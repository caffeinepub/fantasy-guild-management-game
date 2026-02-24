import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Nat "mo:base/Nat";
import Debug "mo:base/Debug";
import Principal "mo:base/Principal";
import Time "mo:base/Time";
import Int "mo:base/Int";
import List "mo:base/List";

import AccessControl "authorization/access-control";
import OutCall "http-outcalls/outcall";
import Migration "migration";

(with migration = Migration.run)
actor GuildManagement {
  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);

  var guildMembers = textMap.empty<Text>();
  var missions = textMap.empty<Text>();
  var resources = textMap.empty<Nat>();
  var userGameStates = principalMap.empty<GameState>();

  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type UserProfile = {
    name : Text;
  };

  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    principalMap.get(userProfiles, caller);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  type GameState = {
    guildMembers : [(Text, Text)];
    missions : [(Text, Text)];
    resources : [(Text, Nat)];
    eventHistory : [EventHistoryEntry];
    aiInteractionHistory : [AIInteractionHistoryEntry];
  };

  type EventHistoryEntry = {
    eventId : Text;
    eventType : Text;
    outcome : Text;
    timestamp : Int;
  };

  type AIInteractionHistoryEntry = {
    interactionId : Text;
    npcName : Text;
    adviceGiven : Text;
    context : Text;
    timestamp : Int;
  };

  public shared ({ caller }) func saveGameState(gameState : GameState) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save game state");
    };
    userGameStates := principalMap.put(userGameStates, caller, gameState);
  };

  public query ({ caller }) func loadGameState() : async ?GameState {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can load game state");
    };
    principalMap.get(userGameStates, caller);
  };

  public func initializeGuild() : async () {
    guildMembers := textMap.fromIter<Text>(Iter.fromArray([("member1", "Warrior"), ("member2", "Mage")]));
    missions := textMap.fromIter<Text>(Iter.fromArray([("mission1", "Dragon Hunt"), ("mission2", "Treasure Search")]));
    resources := textMap.fromIter<Nat>(Iter.fromArray([("gold", 1000), ("items", 5)]));
  };

  public func getGuildMembers() : async [(Text, Text)] {
    Iter.toArray(textMap.entries(guildMembers));
  };

  public func getMissions() : async [(Text, Text)] {
    Iter.toArray(textMap.entries(missions));
  };

  public func getResources() : async [(Text, Nat)] {
    Iter.toArray(textMap.entries(resources));
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func getAIAdvice(context : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can get AI advice");
    };

    let aiAdvice = await OutCall.httpGetRequest("https://api.openai.com/v1/engines/davinci/completions", [], transform);

    let newAIInteraction : AIInteractionHistoryEntry = {
      interactionId = "ai_" # Int.toText(Time.now());
      npcName = "Guild Advisor";
      adviceGiven = aiAdvice;
      context;
      timestamp = Time.now();
    };

    switch (principalMap.get(userGameStates, caller)) {
      case (?gameState) {
        let updatedAIHistory = List.toArray(
          List.push(
            newAIInteraction,
            List.fromArray(gameState.aiInteractionHistory),
          )
        );

        let updatedGameState : GameState = {
          gameState with aiInteractionHistory = updatedAIHistory;
        };

        userGameStates := principalMap.put(userGameStates, caller, updatedGameState);
      };
      case null {};
    };

    aiAdvice;
  };

  public shared ({ caller }) func recordEvent(eventId : Text, eventType : Text, outcome : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can record events");
    };

    let newEvent : EventHistoryEntry = {
      eventId;
      eventType;
      outcome;
      timestamp = Time.now();
    };

    switch (principalMap.get(userGameStates, caller)) {
      case (?gameState) {
        let updatedEventHistory = List.toArray(
          List.push(
            newEvent,
            List.fromArray(gameState.eventHistory),
          )
        );

        let updatedGameState : GameState = {
          gameState with eventHistory = updatedEventHistory;
        };

        userGameStates := principalMap.put(userGameStates, caller, updatedGameState);
      };
      case null {};
    };
  };

  public query ({ caller }) func getEventHistory() : async [EventHistoryEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can get event history");
    };

    switch (principalMap.get(userGameStates, caller)) {
      case (?gameState) { gameState.eventHistory };
      case null { [] };
    };
  };

  public query ({ caller }) func getAIInteractionHistory() : async [AIInteractionHistoryEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can get AI interaction history");
    };

    switch (principalMap.get(userGameStates, caller)) {
      case (?gameState) { gameState.aiInteractionHistory };
      case null { [] };
    };
  };
};


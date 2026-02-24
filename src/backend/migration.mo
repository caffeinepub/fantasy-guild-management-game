import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Principal "mo:base/Principal";
import Int "mo:base/Int";

module {
  type OldGameState = {
    guildMembers : [(Text, Text)];
    missions : [(Text, Text)];
    resources : [(Text, Nat)];
  };

  type OldActor = {
    guildMembers : OrderedMap.Map<Text, Text>;
    missions : OrderedMap.Map<Text, Text>;
    resources : OrderedMap.Map<Text, Nat>;
    userGameStates : OrderedMap.Map<Principal, OldGameState>;
    userProfiles : OrderedMap.Map<Principal, { name : Text }>;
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

  type NewGameState = {
    guildMembers : [(Text, Text)];
    missions : [(Text, Text)];
    resources : [(Text, Nat)];
    eventHistory : [EventHistoryEntry];
    aiInteractionHistory : [AIInteractionHistoryEntry];
  };

  type NewActor = {
    guildMembers : OrderedMap.Map<Text, Text>;
    missions : OrderedMap.Map<Text, Text>;
    resources : OrderedMap.Map<Text, Nat>;
    userGameStates : OrderedMap.Map<Principal, NewGameState>;
    userProfiles : OrderedMap.Map<Principal, { name : Text }>;
  };

  public func run(old : OldActor) : NewActor {
    let principalMap = OrderedMap.Make<Principal>(Principal.compare);

    let newUserGameStates = principalMap.map<OldGameState, NewGameState>(
      old.userGameStates,
      func(_principal, oldGameState) {
        {
          oldGameState with
          eventHistory = [];
          aiInteractionHistory = [];
        };
      },
    );

    {
      old with
      userGameStates = newUserGameStates;
    };
  };
};


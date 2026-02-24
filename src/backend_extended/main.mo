import Cycles "mo:base/ExperimentalCycles";
import Nat "mo:base/Nat";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Iter "mo:base/Iter";

actor GuildManagement {
  transient let textMap = OrderedMap.Make<Text>(Text.compare);

  var guildMembers = textMap.empty<Text>();
  var missions = textMap.empty<Text>();
  var resources = textMap.empty<Nat>();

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

type __CAFFEINE_STORAGE_RefillInformation = {
    proposed_top_up_amount: ?Nat;
};

type __CAFFEINE_STORAGE_RefillResult = {
    success: ?Bool;
    topped_up_amount: ?Nat;
};

    public shared (msg) func __CAFFEINE_STORAGE_refillCashier(refill_information: ?__CAFFEINE_STORAGE_RefillInformation) : async __CAFFEINE_STORAGE_RefillResult {
    let cashier = Principal.fromText("72ch2-fiaaa-aaaar-qbsvq-cai");
    
    assert (cashier == msg.caller);
    
    let current_balance = Cycles.balance();
    let reserved_cycles : Nat = 400_000_000_000;
    
    let current_free_cycles_count : Nat = Nat.sub(current_balance, reserved_cycles);
    
    let cycles_to_send : Nat = switch (refill_information) {
        case null { current_free_cycles_count };
        case (?info) {
            switch (info.proposed_top_up_amount) {
                case null { current_free_cycles_count };
                case (?proposed) { Nat.min(proposed, current_free_cycles_count) };
            }
        };
    };

    let target_canister = actor(Principal.toText(cashier)) : actor {
        account_top_up_v1 : ({ account : Principal }) -> async ();
    };
    
    let current_principal = Principal.fromActor(GuildManagement);
    
    await (with cycles = cycles_to_send) target_canister.account_top_up_v1({ account = current_principal });
    
    return {
        success = ?true;
        topped_up_amount = ?cycles_to_send;
    };
};
};

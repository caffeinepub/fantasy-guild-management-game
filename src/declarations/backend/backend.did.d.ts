import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface _SERVICE {
  'getGuildMembers' : ActorMethod<[], Array<[string, string]>>,
  'getMissions' : ActorMethod<[], Array<[string, string]>>,
  'getResources' : ActorMethod<[], Array<[string, bigint]>>,
  'initializeGuild' : ActorMethod<[], undefined>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];

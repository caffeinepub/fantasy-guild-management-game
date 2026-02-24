export const idlFactory = ({ IDL }) => {
  return IDL.Service({
    'getGuildMembers' : IDL.Func(
        [],
        [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text))],
        [],
      ),
    'getMissions' : IDL.Func([], [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text))], []),
    'getResources' : IDL.Func([], [IDL.Vec(IDL.Tuple(IDL.Text, IDL.Nat))], []),
    'initializeGuild' : IDL.Func([], [], []),
  });
};
export const init = ({ IDL }) => { return []; };

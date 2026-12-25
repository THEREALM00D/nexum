// `react/jsx-runtime` sur le React de la page (React 18 en UMD, qui n'a pas
// de jsx-runtime global) : le bundle n'embarque pas son propre React.
import React from "react";

export const Fragment = React.Fragment;
export function jsx(type, props, key) {
  return React.createElement(
    type,
    key === undefined ? props : { ...props, key },
  );
}
// Enfants statiques : passés un par un, sinon React (en développement) les
// prend pour une liste et réclame une `key` à chacun.
export function jsxs(type, props, key) {
  const { children, ...rest } = props;
  return React.createElement(
    type,
    key === undefined ? rest : { ...rest, key },
    ...children,
  );
}
export const jsxDEV = jsx;

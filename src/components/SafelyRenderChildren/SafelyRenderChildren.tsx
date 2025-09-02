import React, { Children, FC } from "react";

export const SafelyRenderChildren = ({ children }:any) => {
  const count = Children.count(children);
  if (count > 50) {
    return <span>You're attempting to render too many children</span>;
  }

  return <>{children}</>;
};

import type { ReactNode } from "react";
import FormPage from "../common/FormPage";

interface Props {
  width?: number;
  header: ReactNode;
  children: ReactNode;
}

/** Cadre de `ConfigPage` : `FormPage` + en-tête. */
export default function PageFrame({ width, header, children }: Props) {
  return (
    <FormPage width={width}>
      {header}
      {children}
    </FormPage>
  );
}

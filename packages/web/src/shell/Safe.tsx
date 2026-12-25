import { Component, type ReactNode } from "react";

interface Props {
  /** What is drawn. With another one it is tried again. */
  of: string;
  /** What is shown if it cannot be drawn. */
  otherwise: ReactNode;
  children: ReactNode;
}
interface State { of: string; hasFailed: boolean }

/** An error of drawing stays in here: without it, React takes the whole screen away. */
export class Safe extends Component<Props, State> {
  override state: State = { of: this.props.of, hasFailed: false };

  static getDerivedStateFromError(): Partial<State> {
    return { hasFailed: true };
  }

  static getDerivedStateFromProps({ of }: Props, state: State): State | null {
    return of === state.of ? null : { of, hasFailed: false };
  }

  override render(): ReactNode {
    return this.state.hasFailed ? this.props.otherwise : this.props.children;
  }
}

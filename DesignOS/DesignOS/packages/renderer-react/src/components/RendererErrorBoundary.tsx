import React from "react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class RendererErrorBoundary
extends React.Component<
  Props,
  State
> {

  constructor(
    props: Props
  ) {
    super(props);

    this.state = {
      hasError: false
    };
  }

  static getDerivedStateFromError() {

    return {
      hasError: true
    };
  }

  override render() {

    if (
      this.state.hasError
    ) {
      return (
        <div>
          Component rendering failed
        </div>
      );
    }

    return this.props.children;
  }
}
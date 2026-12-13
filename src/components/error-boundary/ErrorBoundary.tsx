import { Component, type ErrorInfo, type ReactNode } from 'react';
import InternalError from '../../pages/internal-error/InternalError';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

// Prevents the app from completely crashing when an uncaught render error occurs.
class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error: ', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  public render() {
    if (this.state.hasError) {
      return <InternalError onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

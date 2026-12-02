import { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Ловить помилки рендеру, щоб замість білого екрана показати повідомлення.
// У App він має key={pathname}, тож при переході на іншу сторінку скидається.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('Unexpected UI error:', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorMessage
          title="Something went wrong on this page"
          message="Try again or go to another page."
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}

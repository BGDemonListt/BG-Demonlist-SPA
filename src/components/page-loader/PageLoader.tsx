import Spinner from '../spinner/Spinner';

export function PageLoader() {
  return (
    <div className="bgdl-container min-h-[55vh] flex items-center justify-center py-16">
      <Spinner size="lg" />
    </div>
  );
}

export default PageLoader;

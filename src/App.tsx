// سimport Calendar from './components/Calendar';
import MoonObserver from './components/moon-observer/MoonObserver';

function App() {
  // return <Calendar />;
    return (
    <main className="min-h-screen bg-base-200 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <MoonObserver />
      </div>
    </main>
  );

}

export default App;

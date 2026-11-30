import { ThemeProvider } from '~/components/theme-provider';
import {
  AppNavigation,
  AppNavigationProvider,
  useAppNavigation,
} from '~/components/app-navigation';
import { TooltipProvider } from '~/components/ui/tooltip';
import { AIAssistant } from './ai-assistant';
import { Settings } from './settings';

function PageRouter() {
  const { page } = useAppNavigation();

  if (page === 'ai-assistant') {
    return <AIAssistant />;
  }

  if (page === 'settings') {
    return <Settings />;
  }
}

export function App() {
  return (
    <ThemeProvider>
      <TooltipProvider delay={200}>
        <AppNavigationProvider>
          <div className="h-dvh">
            <AppNavigation />

            <PageRouter />
          </div>
        </AppNavigationProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

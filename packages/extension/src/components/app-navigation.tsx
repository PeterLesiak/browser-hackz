import {
  createContext,
  use,
  useState,
  type ComponentProps,
  type PropsWithChildren,
} from 'react';
import {
  BotMessageSquareIcon,
  DatabaseZapIcon,
  HatGlassesIcon,
  Settings2Icon,
  type LucideIcon,
} from 'lucide-react';

import { Drawer, DrawerContent } from '~/components/ui/drawer';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import { Button } from '~/components/ui/button';
import { useHiddenMode } from '~/hooks/use-hidden-mode';
import { cn } from '~/lib/utils';

export type AppPage = 'ai-assistant' | 'custom-data' | 'settings';

export interface AppNavigationContextType {
  page: AppPage;
  setPage: (page: AppPage) => void;
}

export const AppNavigationContext = createContext<AppNavigationContextType | null>(null);

export function useAppNavigation(): AppNavigationContextType {
  const context = use(AppNavigationContext);

  if (!context) {
    throw 'Called useAppNavigation outside of AppNavigationProvider';
  }

  return context;
}

export function AppNavigationProvider({ children }: PropsWithChildren) {
  const [page, setPage] = useState<AppPage>('ai-assistant');

  return (
    <AppNavigationContext.Provider value={{ page, setPage }}>
      {children}
    </AppNavigationContext.Provider>
  );
}

const navigationLinks: { page: AppPage; tooltip: string; icon: LucideIcon }[] = [
  {
    page: 'ai-assistant',
    tooltip: 'AI Assistant',
    icon: BotMessageSquareIcon,
  },
  {
    page: 'custom-data',
    tooltip: 'Context & Custom Data',
    icon: DatabaseZapIcon,
  },
  {
    page: 'settings',
    tooltip: 'Settings',
    icon: Settings2Icon,
  },
];

export function AppNavigation({ className, ...props }: ComponentProps<'nav'>) {
  const navigation = useAppNavigation();
  const { isHiddenMode, setIsHiddenMode } = useHiddenMode();

  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        onMouseEnter={() => setOpen(true)}
        className="absolute right-0 bottom-0 left-0 z-40 grid place-items-center pt-1 pb-2"
      >
        <span className="bg-muted h-1.5 w-1/3 rounded-full"></span>
      </div>

      <Drawer open={open} onOpenChange={setOpen} modal={false} showSwipeHandle>
        <DrawerContent onMouseLeave={() => setOpen(false)} className="bg-neutral-950">
          <nav
            className={cn(
              'flex items-center justify-center gap-4 rounded-full py-3',
              className,
            )}
            {...props}
          >
            {navigationLinks.map(item => (
              <Tooltip key={item.page}>
                <TooltipTrigger
                  render={
                    <Button
                      onClick={() => navigation.setPage(item.page)}
                      variant="ghost"
                      size="icon-xl"
                      className={`${navigation.page === item.page ? 'bg-cyan-300/5 hover:bg-cyan-300/5!' : ''} rounded-full transition`}
                    >
                      <item.icon
                        className={`${navigation.page === item.page ? 'stroke-cyan-300' : ''} transition duration-400`}
                      />
                    </Button>
                  }
                />
                <TooltipContent side="top">{item.tooltip}</TooltipContent>
              </Tooltip>
            ))}

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    onClick={() => setIsHiddenMode(!isHiddenMode)}
                    variant="ghost"
                    size="icon-xl"
                    className={`${isHiddenMode ? 'bg-cyan-300/5' : ''} rounded-full`}
                  >
                    <HatGlassesIcon className={isHiddenMode ? 'stroke-cyan-300' : ''} />
                  </Button>
                }
              />
              <TooltipContent side="top">
                {isHiddenMode ? 'Disable Hidden Mode' : 'Enable Hidden Mode'}
              </TooltipContent>
            </Tooltip>
          </nav>
        </DrawerContent>
      </Drawer>
    </>
  );
}

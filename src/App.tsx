import { useCallback, useEffect, useState } from 'react';
import { PROFILE, PROJECTS, type ProjectItem } from './data/projects';
import { useCopyEmail } from './hooks/useCopyEmail';
import { useResumeAction } from './hooks/useResumeAction';
import { buildCaseStudyHash, parseCaseStudyHash } from './utils/portfolioLogic';
import { MotionProvider } from './components/motion/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WorkSection } from './components/WorkSection';
import { StackSection } from './components/StackSection';
import { CredentialsSection } from './components/CredentialsSection';
import { TimelineSection } from './components/TimelineSection';
import { ContactFooter } from './components/ContactFooter';
import { CommandPalette } from './components/CommandPalette';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { MotionTemplateDrawer } from './components/MotionTemplateDrawer';
import { Toast } from './components/Toast';

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [motionOpen, setMotionOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(() => {
    const id = parseCaseStudyHash(window.location.hash);
    return id ? PROJECTS.find((p) => p.id === id) ?? null : null;
  });
  const [customToast, setCustomToast] = useState<string | null>(null);
  const { copiedMessage, copyEmail, dismissToast } = useCopyEmail(PROFILE.email);

  const notify = useCallback((message: string) => {
    setCustomToast(message);
    window.setTimeout(() => {
      setCustomToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const { handleResumeClick } = useResumeAction(PROFILE.resumeUrl, notify);

  const selectProject = useCallback((project: ProjectItem | null) => {
    setSelectedProject(project);
    const nextHash = buildCaseStudyHash(project?.id ?? null);
    if (project) {
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    } else if (parseCaseStudyHash(window.location.hash)) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  const openProjectById = useCallback(
    (projectId: string) => {
      const match = PROJECTS.find((p) => p.id === projectId);
      if (match) selectProject(match);
    },
    [selectProject],
  );

  const copyProjectLink = useCallback(
    async (project: ProjectItem) => {
      const url = `${window.location.origin}${window.location.pathname}${buildCaseStudyHash(project.id)}`;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
        }
      } catch {
        // Fallback silently; URL bar already holds the deep link
      }
      notify(`Copied link to ${project.title}`);
    },
    [notify],
  );

  useEffect(() => {
    const onHashChange = () => {
      const id = parseCaseStudyHash(window.location.hash);
      setSelectedProject(id ? PROJECTS.find((p) => p.id === id) ?? null : null);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        selectProject(null);
        setMotionOpen(false);
        setPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectProject]);

  const activeToast = customToast ?? copiedMessage;
  const dismissActiveToast = () => {
    setCustomToast(null);
    dismissToast();
  };

  return (
    <MotionProvider>
      <div className="min-h-screen bg-[#07090F] text-[#F1F5F9]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#38BDF8] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#07090F]"
        >
          Skip to content
        </a>

        <Navbar onOpenPalette={() => setPaletteOpen(true)} />

        <main id="main-content">
          <Hero
            onCopyEmail={copyEmail}
            emailCopied={Boolean(copiedMessage)}
            onOpenMotionTemplates={() => setMotionOpen(true)}
            onResumeClick={handleResumeClick}
          />
          <WorkSection onOpenProject={selectProject} />
          <StackSection />
          <CredentialsSection />
          <TimelineSection />
        </main>

        <ContactFooter
          onCopyEmail={copyEmail}
          emailCopied={Boolean(copiedMessage)}
          onOpenMotionTemplates={() => setMotionOpen(true)}
          onResumeClick={handleResumeClick}
        />

        <CommandPalette
          isOpen={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onOpenProject={openProjectById}
          onCopyEmail={copyEmail}
          onOpenMotionTemplates={() => setMotionOpen(true)}
          onOpenResume={() => void handleResumeClick()}
        />

        <CaseStudyDrawer
          project={selectedProject}
          onClose={() => selectProject(null)}
          onCopyLink={copyProjectLink}
        />

        <MotionTemplateDrawer
          isOpen={motionOpen}
          onClose={() => setMotionOpen(false)}
          onNotify={notify}
        />

        <Toast message={activeToast} onDismiss={dismissActiveToast} />
      </div>
    </MotionProvider>
  );
}

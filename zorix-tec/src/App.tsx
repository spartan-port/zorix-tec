import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from './store/useAppStore';
import Landing from './components/Landing/Landing';
import BuildingViewer from './components/BuildingViewer/BuildingViewer';
import FloorPlanView from './components/FloorPlan/FloorPlanView';
import EnquiryModal from './components/Enquiry/EnquiryModal';
import WalkthroughView from './components/Walkthrough/WalkthroughView';

export default function App() {
  const view = useAppStore((s) => s.view);
  return (
    <div className="relative h-full overflow-hidden bg-ink">
      <AnimatePresence mode="wait" initial={false}>
        {view === 'landing' && <motion.div key="landing" className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}><Landing /></motion.div>}
        {view === 'building' && <motion.div key="building" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}><BuildingViewer /></motion.div>}
        {view === 'floorplan' && <div key="plan" className="absolute inset-0"><FloorPlanView /></div>}
      </AnimatePresence>
      <WalkthroughView />
      <EnquiryModal />
    </div>
  );
}

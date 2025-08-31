'use client';

import { useState, useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, User, Briefcase, Mic, Wand2, Sun, Moon, Loader2, Copy, Check, AlertTriangle, Send, Pencil, ChevronDown, Sparkles } from 'lucide-react';
import axios from 'axios';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const steps = [
  { id: 1, name: 'Job Details', icon: FileText },
  { id: 2, name: 'Your Profile', icon: User },
  { id: 3, name: 'Relevant Work', icon: Briefcase },
  { id: 4, name: 'Customization', icon: Mic },
  { id: 5, name: 'Generate', icon: Wand2 },
];
const totalSteps = steps.length;

const ThemeToggle = () => {
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-10 w-10" />;

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-full text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={theme}
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 90 }}
          transition={{ duration: 0.2 }}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.div>
      </AnimatePresence>
    </button>
  );
};

const ProgressBar = ({ currentStep }) => {
    const progress = ((currentStep - 1) / (totalSteps -1)) * 100;
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                 {steps.map((step) => (
                    <div key={step.id} className="flex flex-col items-center flex-1">
                        <motion.div
                          animate={currentStep >= step.id ? "active" : "inactive"}
                          variants={{
                            active: { scale: 1.1, backgroundColor: '#3b82f6', color: '#ffffff' },
                            inactive: { scale: 1, backgroundColor: '#f1f5f9', color: '#64748b' }
                          }}
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm",
                            "dark:inactive:bg-slate-700 dark:inactive:text-slate-400"
                          )}
                        >
                          <step.icon className="w-5 h-5" />
                        </motion.div>
                        <span className={cn(
                          "text-xs mt-2 text-center", 
                          currentStep >= step.id ? "font-semibold text-slate-700 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"
                        )}>
                          {step.name}
                        </span>
                    </div>
                ))}
            </div>
             <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <motion.div className="bg-gradient-to-r from-sky-500 to-blue-600 h-2 rounded-full" initial={{ width: 0 }} animate={{ width: `${progress}%`}} transition={{ duration: 0.5, ease: "easeInOut" }} />
            </div>
        </div>
    );
};

const FormStep = ({ children, onNext, onBack, isFirst, canProceed }) => (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    transition={{ type: "spring", stiffness: 300, damping: 30 }}
    className="w-full absolute top-0 left-0"
  >
    <div className="space-y-6">{children}</div>
    <div className="mt-8 flex justify-between items-center">
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onBack} className={cn("px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold transition-colors", isFirst ? 'invisible' : 'visible')}>Back</motion.button>
      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onNext} disabled={!canProceed} className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2">Next <Send className="w-4 h-4" /></motion.button>
    </div>
  </motion.div>
);

const FieldWrapper = ({ children, id, label, Icon, error }) => (
    <div>
        <label htmlFor={id} className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            <Icon className="h-4 w-4 mr-2 text-slate-400 dark:text-slate-500" />{label}
        </label>
        {children}
        <AnimatePresence>
            {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 text-xs text-red-500 font-semibold">{error}</motion.p>}
        </AnimatePresence>
    </div>
);

const TextareaField = ({ id, label, Icon, error, ...props }) => (
    <FieldWrapper id={id} label={label} Icon={Icon} error={error}>
        <textarea id={id} {...props} className={cn("w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-slate-50 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500", error ? 'border-red-500/50' : '')} />
    </FieldWrapper>
);

const CustomSelect = ({ id, label, Icon, options, value, onChange, error }) => {
    return (
        <FieldWrapper id={id} label={label} Icon={Icon} error={error}>
          <div className="relative">
            <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn("w-full pl-3 pr-10 py-2 bg-slate-100 dark:bg-slate-800/50 text-slate-900 dark:text-slate-50 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition-all", error ? 'border-red-500/50' : '')}>
                {options.map(option => (<option key={option} value={option}>{option}</option>))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
           </div>
        </FieldWrapper>
    );
};

const ReviewCard = ({ title, onEdit, children }) => (
    <div className="bg-slate-100/50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50 p-4">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200 dark:border-slate-700/50">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h3>
            <button type="button" onClick={onEdit} className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                <Pencil className="h-3 w-3" />Edit
            </button>
        </div>
        {children}
    </div>
);

const ReviewItem = ({ value }) => (
    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap break-words line-clamp-3">{value || 'N/A'}</p>
);

const ProposalDisplay = ({ proposal, isLoading, error }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (proposal) {
      navigator.clipboard.writeText(proposal);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const SkeletonLoader = () => (
    <div className="space-y-4 animate-pulse">
      {[...Array(10)].map((_, i) => (
         <div key={i} className={cn("h-4 bg-slate-200 dark:bg-slate-700 rounded", i % 4 === 0 ? "w-3/4" : i % 4 === 1 ? "w-full" : i % 4 === 2 ? "w-5/6" : "w-1/2")}></div>
      ))}
    </div>
  );

  return (
    <div className="flex-grow flex flex-col p-0 overflow-hidden relative min-h-[400px] lg:min-h-0 bg-white/50 dark:bg-slate-800/30 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
        <div className="p-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                Your Proposal
            </h2>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleCopy} disabled={!proposal || isLoading} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <AnimatePresence mode="wait">
                  {copied ? 
                    <motion.div key="check" initial={{scale:0}} animate={{scale:1}}><Check className="w-5 h-5 text-green-500" /></motion.div> : 
                    <motion.div key="copy" initial={{scale:0}} animate={{scale:1}}><Copy className="w-5 h-5 text-slate-500 dark:text-slate-400" /></motion.div>
                  }
                </AnimatePresence>
            </motion.button>
        </div>
        <div className="p-6 flex-grow overflow-y-auto">
            {isLoading && <SkeletonLoader />}
            {error && <div className="text-red-500 flex flex-col items-center justify-center h-full text-center gap-2"><AlertTriangle className="w-8 h-8"/><span className="font-semibold">Error Generating Proposal</span><span>{error}</span></div>}
            {!isLoading && !error && !proposal && 
              <div className="text-slate-500 dark:text-slate-400 flex flex-col items-center justify-center h-full text-center gap-3">
                <Wand2 className="w-12 h-12 text-slate-300 dark:text-slate-600"/>
                <h3 className="font-semibold text-slate-700 dark:text-slate-300">Awaiting Your Brilliance</h3>
                <p className="text-sm">Complete the steps to generate your personalized, high-impact proposal.</p>
              </div>
            }
            {proposal && <div className="prose prose-sm dark:prose-invert max-w-none prose-p:text-slate-700 dark:prose-p:text-slate-300">{proposal}</div>}
        </div>
    </div>
  );
};

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    jobDescription: '',
    aboutSelf: '',
    portfolio: '',
    tone: 'Professional',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [generatedProposal, setGeneratedProposal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if(formErrors[name]) {
        setFormErrors(prev => ({...prev, [name]: null}))
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const validateStep = () => {
    const newErrors = {};
    if (currentStep === 1 && formData.jobDescription.trim().length < 50) {
        newErrors.jobDescription = 'Please provide a job description of at least 50 characters.';
    }
    if (currentStep === 2 && formData.aboutSelf.trim().length < 50) {
        newErrors.aboutSelf = 'Please tell us about yourself (at least 50 characters).';
    }
    if (currentStep === 3 && formData.portfolio.trim().length < 10) {
        newErrors.portfolio = 'Please provide a portfolio link or describe a project.';
    }
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const nextStep = () => {
    if (validateStep()) {
        setCurrentStep(prev => Math.min(prev + 1, totalSteps))
    };
  }
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));
  const goToStep = (step) => setCurrentStep(step);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setGeneratedProposal('');
    try {
      const response = await axios.post('/api/generate', formData);
      setGeneratedProposal(response.data.proposal);
    } catch (err) {
      setError(err.response?.data?.error || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8 font-sans transition-colors duration-300">
      <div className="fixed top-0 left-0 w-full h-full bg-gradient-to-br from-white via-sky-100 to-blue-200 dark:from-slate-900 dark:via-slate-800 dark:to-blue-900/50 -z-10"></div>
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8 lg:mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-slate-50 dark:to-slate-400"
          >
            AI Proposal Architect
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-600 dark:text-slate-400 mt-2"
          >
            Engineer winning Upwork proposals in seconds.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="p-6 md:p-8 space-y-8 sticky top-8 bg-white/50 dark:bg-slate-800/30 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
            <ProgressBar currentStep={currentStep} />
            <div className="overflow-hidden relative min-h-[420px]">
              <AnimatePresence mode="wait">
                <div key={currentStep}>
                    {currentStep === 1 && (
                      <FormStep onNext={nextStep} isFirst canProceed={formData.jobDescription.trim().length >= 50}>
                        <TextareaField id="jobDescription" name="jobDescription" value={formData.jobDescription} onChange={handleInputChange} label="Job Description" Icon={FileText} placeholder="Paste the full job description here..." rows="12" error={formErrors.jobDescription}/>
                      </FormStep>
                    )}
                    {currentStep === 2 && (
                      <FormStep onNext={nextStep} onBack={prevStep} canProceed={formData.aboutSelf.trim().length >= 50}>
                        <TextareaField id="aboutSelf" name="aboutSelf" value={formData.aboutSelf} onChange={handleInputChange} label="About You" Icon={User} placeholder="e.g., I'm a senior full-stack developer with 8 years of experience specializing in the MERN stack..." rows="12" error={formErrors.aboutSelf}/>
                      </FormStep>
                    )}
                    {currentStep === 3 && (
                      <FormStep onNext={nextStep} onBack={prevStep} canProceed={formData.portfolio.trim().length >= 10}>
                         <TextareaField id="portfolio" name="portfolio" value={formData.portfolio} onChange={handleInputChange} label="Relevant Experience & Portfolio" Icon={Briefcase} placeholder="Link your portfolio or describe 1-2 highly relevant past projects..." rows="12" error={formErrors.portfolio}/>
                      </FormStep>
                    )}
                    {currentStep === 4 && (
                      <FormStep onNext={nextStep} onBack={prevStep} canProceed={true}>
                          <CustomSelect id="tone" label="Proposal Tone" Icon={Mic} value={formData.tone} onChange={(v) => handleSelectChange('tone', v)} options={['Professional', 'Friendly', 'Enthusiastic', 'Formal', 'Casual']} />
                          <TextareaField id="notes" name="notes" value={formData.notes} onChange={handleInputChange} label="Special Instructions (Optional)" Icon={Pencil} placeholder="e.g., Emphasize my experience with real-time data visualization." rows="6" />
                      </FormStep>
                    )}
                     {currentStep === 5 && (
                      <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="w-full absolute top-0 left-0">
                        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                            <ReviewCard title="Job Description" onEdit={() => goToStep(1)}><ReviewItem value={formData.jobDescription} /></ReviewCard>
                            <ReviewCard title="About You" onEdit={() => goToStep(2)}><ReviewItem value={formData.aboutSelf} /></ReviewCard>
                            <ReviewCard title="Relevant Experience" onEdit={() => goToStep(3)}><ReviewItem value={formData.portfolio} /></ReviewCard>
                            <ReviewCard title="Customization" onEdit={() => goToStep(4)}>
                                <p className="text-sm"><strong className="font-semibold text-slate-700 dark:text-slate-300">Tone:</strong> <span className="text-slate-600 dark:text-slate-400">{formData.tone}</span></p>
                                <p className="text-sm"><strong className="font-semibold text-slate-700 dark:text-slate-300">Notes:</strong> <ReviewItem value={formData.notes} /></p>
                            </ReviewCard>
                        </div>
                        <div className="mt-8 flex justify-between items-center">
                           <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={prevStep} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold transition-colors">Back</motion.button>
                           <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98, y: 0 }} onClick={handleSubmit} disabled={isLoading} className="w-auto px-6 py-3 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-lg shadow-lg shadow-blue-500/30">
                             {isLoading ? <Loader2 className="w-6 h-6 animate-spin"/> : <Wand2 className="w-6 h-6"/>}
                             {isLoading ? 'Generating...' : 'Generate Proposal'}
                           </motion.button>
                        </div>
                      </motion.div>
                    )}
                </div>
              </AnimatePresence>
            </div>
          </div>
          
          <ProposalDisplay proposal={generatedProposal} isLoading={isLoading} error={error} />
        </div>
      </div>
    </main>
  );
}
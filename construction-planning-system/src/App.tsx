/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Calculator, 
  Calendar, 
  HardHat, 
  Hammer, 
  DollarSign, 
  FileText, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Building2,
  Ruler,
  Layers
} from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

const InputField = ({ label, name, type = "text", value, onChange, prefix = "", min, max, step }: any) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs uppercase tracking-widest text-blue-300 font-semibold">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400">{prefix}</span>}
      <input 
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        required
        className={`w-full bg-blue-950/50 border border-blue-500/30 rounded-none p-2.5 text-blue-50 font-mono focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-300 transition-all ${prefix ? 'pl-8' : ''}`}
      />
    </div>
  </div>
);

const SelectField = ({ label, name, value, onChange, options }: any) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs uppercase tracking-widest text-blue-300 font-semibold">{label}</label>
    <select 
      name={name}
      value={value}
      onChange={onChange}
      className="w-full bg-blue-950/50 border border-blue-500/30 rounded-none p-2.5 text-blue-50 font-mono focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-300 transition-all appearance-none"
    >
      {options.map((opt: string) => (
        <option key={opt} value={opt} className="bg-blue-900">{opt}</option>
      ))}
    </select>
  </div>
);

const BlueprintCard = ({ title, icon: Icon, children, delay = 0, className = "" }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className={`border border-blue-400/30 bg-blue-900/20 backdrop-blur-md p-5 relative group hover:border-blue-400/60 transition-colors ${className}`}
  >
    {/* Corner accents */}
    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-blue-400"></div>
    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-blue-400"></div>
    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-blue-400"></div>
    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-blue-400"></div>
    
    <div className="flex items-center gap-3 mb-4 border-b border-blue-400/20 pb-3">
      <Icon className="w-5 h-5 text-blue-300" />
      <h3 className="text-sm md:text-base uppercase tracking-widest font-bold text-blue-100">{title}</h3>
    </div>
    <div className="text-sm text-blue-50/90">
      {children}
    </div>
  </motion.div>
);

export default function App() {
  const [formData, setFormData] = useState({
    projectName: 'Downtown Office Complex',
    sqft: 15000,
    floors: 3,
    buildingType: 'Commercial',
    budget: 2500000,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'projectName' || name === 'buildingType' ? value : Number(value)
    }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `Analyze this construction project and provide a detailed plan:
Name: ${formData.projectName}
Size: ${formData.sqft} sq ft
Floors: ${formData.floors}
Type: ${formData.buildingType}
Budget: $${formData.budget}

Provide realistic estimates for workers, timeline, materials, and cost breakdown.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              workerEstimation: {
                type: Type.OBJECT,
                properties: {
                  totalWorkers: { type: Type.INTEGER },
                  roles: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        role: { type: Type.STRING },
                        count: { type: Type.INTEGER }
                      }
                    }
                  }
                }
              },
              timeline: {
                type: Type.OBJECT,
                properties: {
                  totalWeeks: { type: Type.INTEGER },
                  phases: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phaseName: { type: Type.STRING },
                        durationWeeks: { type: Type.INTEGER },
                        description: { type: Type.STRING }
                      }
                    }
                  }
                }
              },
              materials: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    quantity: { type: Type.STRING },
                    estimatedCost: { type: Type.NUMBER }
                  }
                }
              },
              costBreakdown: {
                type: Type.OBJECT,
                properties: {
                  totalEstimatedCost: { type: Type.NUMBER },
                  categories: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        category: { type: Type.STRING },
                        cost: { type: Type.NUMBER }
                      }
                    }
                  }
                }
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      });

      if (response.text) {
        const data = JSON.parse(response.text);
        setResults(data);
      } else {
        throw new Error("Empty response from AI");
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate analysis. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-blue-50 font-mono relative overflow-x-hidden selection:bg-blue-400/30">
      {/* Blueprint Grid Background */}
      <div className="fixed inset-0 pointer-events-none z-0" style={{
        backgroundImage: `
          linear-gradient(rgba(56, 189, 248, 0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(56, 189, 248, 0.05) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px'
      }}></div>
      <div className="fixed inset-0 pointer-events-none z-0" style={{
        backgroundImage: `
          linear-gradient(rgba(56, 189, 248, 0.1) 2px, transparent 2px),
          linear-gradient(90deg, rgba(56, 189, 248, 0.1) 2px, transparent 2px)
        `,
        backgroundSize: '100px 100px'
      }}></div>

      <div className="relative z-10 container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        <header className="mb-8 md:mb-12 border-b-2 border-blue-500/30 pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold tracking-widest uppercase flex items-center gap-3 text-white">
                <FileText className="w-8 h-8 text-blue-400" />
                Construction Planning System
              </h1>
              <p className="text-blue-300 mt-2 text-xs md:text-sm uppercase tracking-[0.2em]">AI-Powered Project Analysis & Recommendations</p>
            </div>
            <div className="text-left md:text-right text-xs text-blue-400/60 uppercase tracking-widest">
              <p>System Status: <span className="text-emerald-400">Online</span></p>
              <p>Model: Granite-3.3-2B (Simulated)</p>
            </div>
          </div>
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* Form Section */}
          <div className="lg:col-span-4 space-y-6">
            <BlueprintCard title="Project Parameters" icon={Calculator}>
              <form onSubmit={handleAnalyze} className="space-y-5">
                <InputField 
                  label="Project Name" 
                  name="projectName" 
                  value={formData.projectName} 
                  onChange={handleInputChange} 
                />
                <div className="grid grid-cols-2 gap-4">
                  <InputField 
                    label="Total Sq Ft" 
                    name="sqft" 
                    type="number" 
                    min="100"
                    value={formData.sqft} 
                    onChange={handleInputChange} 
                    prefix={<Ruler className="w-4 h-4" />}
                  />
                  <InputField 
                    label="Floors" 
                    name="floors" 
                    type="number" 
                    min="1"
                    value={formData.floors} 
                    onChange={handleInputChange} 
                    prefix={<Layers className="w-4 h-4" />}
                  />
                </div>
                <SelectField 
                  label="Building Type" 
                  name="buildingType" 
                  value={formData.buildingType} 
                  onChange={handleInputChange} 
                  options={['Residential', 'Commercial', 'Industrial', 'Infrastructure']}
                />
                <InputField 
                  label="Estimated Budget" 
                  name="budget" 
                  type="number" 
                  min="1000"
                  step="1000"
                  value={formData.budget} 
                  onChange={handleInputChange} 
                  prefix={<DollarSign className="w-4 h-4" />}
                />
                
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-widest py-3 px-4 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-blue-400"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Generate Blueprint
                    </>
                  )}
                </button>

                {error && (
                  <div className="mt-4 p-3 bg-red-900/50 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}
              </form>
            </BlueprintCard>
            
            {/* Info Card */}
            <BlueprintCard title="System Info" icon={Building2} delay={0.1}>
              <div className="text-xs space-y-3 text-blue-300/80">
                <p>Enter project parameters to generate a comprehensive construction plan.</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Worker estimation & roles</li>
                  <li>Phased timeline generation</li>
                  <li>Material requirements</li>
                  <li>Detailed cost breakdown</li>
                </ul>
              </div>
            </BlueprintCard>
          </div>
          
          {/* Results Section */}
          <div className="lg:col-span-8">
            {!results && !loading && (
              <div className="h-full min-h-[400px] border border-blue-500/30 border-dashed flex flex-col items-center justify-center text-blue-400/50 p-8 text-center bg-blue-900/10">
                <FileText className="w-16 h-16 mb-4 opacity-50" />
                <p className="uppercase tracking-widest text-sm">Awaiting Project Parameters</p>
                <p className="text-xs mt-2 max-w-md">Submit the form to generate AI-powered construction analysis and recommendations.</p>
              </div>
            )}

            {loading && (
              <div className="h-full min-h-[400px] border border-blue-500/30 flex flex-col items-center justify-center text-blue-400 p-8 text-center bg-blue-900/10">
                <Loader2 className="w-12 h-12 mb-4 animate-spin" />
                <p className="uppercase tracking-widest text-sm animate-pulse">Processing Data...</p>
                <div className="w-64 h-1 bg-blue-950 mt-6 overflow-hidden">
                  <motion.div 
                    className="h-full bg-blue-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
              </div>
            )}

            {results && !loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Top Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <BlueprintCard title="Total Cost" icon={DollarSign} delay={0.1} className="!p-4">
                    <div className="text-2xl md:text-3xl font-bold text-white">
                      ${results.costBreakdown?.totalEstimatedCost?.toLocaleString() || 0}
                    </div>
                    <div className="text-xs text-blue-300 mt-1 uppercase">Estimated Budget</div>
                  </BlueprintCard>
                  <BlueprintCard title="Timeline" icon={Calendar} delay={0.2} className="!p-4">
                    <div className="text-2xl md:text-3xl font-bold text-white">
                      {results.timeline?.totalWeeks || 0} <span className="text-lg text-blue-300">Weeks</span>
                    </div>
                    <div className="text-xs text-blue-300 mt-1 uppercase">Project Duration</div>
                  </BlueprintCard>
                  <BlueprintCard title="Workforce" icon={HardHat} delay={0.3} className="!p-4">
                    <div className="text-2xl md:text-3xl font-bold text-white">
                      {results.workerEstimation?.totalWorkers || 0} <span className="text-lg text-blue-300">Personnel</span>
                    </div>
                    <div className="text-xs text-blue-300 mt-1 uppercase">Required Team Size</div>
                  </BlueprintCard>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cost Breakdown */}
                  <BlueprintCard title="Cost Breakdown" icon={DollarSign} delay={0.4}>
                    <div className="space-y-4">
                      {results.costBreakdown?.categories?.map((cat: any, idx: number) => {
                        const maxCost = Math.max(...results.costBreakdown.categories.map((c: any) => c.cost));
                        const percentage = (cat.cost / maxCost) * 100;
                        return (
                          <div key={idx}>
                            <div className="flex justify-between text-xs mb-1.5">
                              <span className="uppercase text-blue-200">{cat.category}</span>
                              <span className="text-white">${cat.cost.toLocaleString()}</span>
                            </div>
                            <div className="h-1.5 w-full bg-blue-950 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1, delay: 0.5 + (idx * 0.1) }}
                                className="h-full bg-blue-400"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </BlueprintCard>

                  {/* Worker Roles */}
                  <BlueprintCard title="Team Composition" icon={HardHat} delay={0.5}>
                    <div className="space-y-3">
                      {results.workerEstimation?.roles?.map((role: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between border-b border-blue-500/20 pb-2 last:border-0">
                          <span className="text-sm text-blue-200">{role.role}</span>
                          <span className="font-bold text-white bg-blue-900/50 px-2 py-0.5 border border-blue-500/30">
                            {role.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </BlueprintCard>
                </div>

                {/* Timeline */}
                <BlueprintCard title="Project Phases" icon={Calendar} delay={0.6}>
                  <div className="space-y-4">
                    {results.timeline?.phases?.map((phase: any, idx: number) => (
                      <div key={idx} className="relative pl-6 pb-4 border-l border-blue-500/30 last:border-0 last:pb-0">
                        <div className="absolute left-[-5px] top-1 w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)]"></div>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 mb-1">
                          <h4 className="font-bold text-white uppercase tracking-wide text-sm">{phase.phaseName}</h4>
                          <span className="text-xs bg-blue-800/50 text-blue-200 px-2 py-0.5 border border-blue-500/30 w-fit">
                            {phase.durationWeeks} Weeks
                          </span>
                        </div>
                        <p className="text-xs text-blue-300/80 leading-relaxed">{phase.description}</p>
                      </div>
                    ))}
                  </div>
                </BlueprintCard>

                {/* Materials */}
                <BlueprintCard title="Key Materials" icon={Hammer} delay={0.7}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-blue-500/30 text-blue-300 uppercase tracking-wider text-xs">
                          <th className="pb-2 font-medium">Material</th>
                          <th className="pb-2 font-medium">Quantity</th>
                          <th className="pb-2 font-medium text-right">Est. Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-blue-500/10">
                        {results.materials?.map((mat: any, idx: number) => (
                          <tr key={idx} className="hover:bg-blue-900/20 transition-colors">
                            <td className="py-2 text-blue-100">{mat.item}</td>
                            <td className="py-2 text-blue-300">{mat.quantity}</td>
                            <td className="py-2 text-right text-white">${mat.estimatedCost?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </BlueprintCard>

                {/* Recommendations */}
                <BlueprintCard title="AI Recommendations" icon={AlertCircle} delay={0.8}>
                  <ul className="space-y-2">
                    {results.recommendations?.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-blue-200">
                        <ChevronRight className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
                        <span className="leading-relaxed">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </BlueprintCard>

              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


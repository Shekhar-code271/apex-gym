import React, { useState } from 'react';
import { Dumbbell, Utensils, Plus, Calendar, Clock, Sparkles, CheckCircle2, User, ChevronRight } from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { WorkoutPlan, DietPlan } from '../../types';

export const WorkoutsDietModule: React.FC = () => {
  const { workoutPlans, dietPlans, members, addToast } = useGym();
  const [activeTab, setActiveTab] = useState<'workouts' | 'diets'>('workouts');
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutPlan>(workoutPlans[0]);
  const [selectedDiet, setSelectedDiet] = useState<DietPlan>(dietPlans[0]);

  const [assignModal, setAssignModal] = useState<{ type: 'workout' | 'diet'; planName: string } | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.memberId || '');

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const mem = members.find((m) => m.memberId === selectedMemberId);
    if (!mem || !assignModal) return;

    addToast(
      'success',
      'Plan Assigned',
      `Assigned ${assignModal.planName} to ${mem.name} (${mem.memberId}). Notification queued!`
    );
    setAssignModal(null);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Workout & Diet Plans Management</h1>
            <p className="text-xs text-slate-400">
              Personalized hypertrophy programs, metabolic conditioning & macro nutrition blueprints
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('workouts')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all ${
              activeTab === 'workouts'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>Workout Programs ({workoutPlans.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('diets')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all ${
              activeTab === 'diets'
                ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Nutrition & Diets ({dietPlans.length})</span>
          </button>
        </div>
      </div>

      {/* Main Body */}
      {activeTab === 'workouts' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Workout Plans List */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
              Workout Templates
            </span>
            {workoutPlans.map((plan) => (
              <div
                key={plan.id}
                onClick={() => setSelectedWorkout(plan)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedWorkout.id === plan.id
                    ? 'bg-slate-900 border-emerald-500/60 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-white text-sm">{plan.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                    {plan.level}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-400 text-xs mt-2">
                  <span>Goal: {plan.goal}</span>
                  <span>•</span>
                  <span>{plan.daysPerWeek} days / week</span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                  <span>{plan.assignedMembersCount} members enrolled</span>
                  <ChevronRight className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Exercise Table */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-extrabold text-white">{selectedWorkout.name}</h2>
                <p className="text-xs text-slate-400">
                  {selectedWorkout.goal} • {selectedWorkout.level} • {selectedWorkout.daysPerWeek} Days/Week
                </p>
              </div>

              <button
                onClick={() => setAssignModal({ type: 'workout', planName: selectedWorkout.name })}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Assign to Member</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="py-2.5">Day & Muscle Split</th>
                    <th className="py-2.5">Exercise Name</th>
                    <th className="py-2.5 text-center">Sets</th>
                    <th className="py-2.5 text-center">Reps</th>
                    <th className="py-2.5 text-right">Rest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  {selectedWorkout.exercises.map((ex, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      <td className="py-3 font-semibold text-emerald-400">{ex.day}</td>
                      <td className="py-3 font-bold text-slate-100">{ex.exercise}</td>
                      <td className="py-3 text-center font-mono text-slate-300">{ex.sets}</td>
                      <td className="py-3 text-center font-mono text-cyan-300">{ex.reps}</td>
                      <td className="py-3 text-right font-mono text-slate-400">{ex.rest}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Diet Plans List */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
              Nutrition Blueprints
            </span>
            {dietPlans.map((diet) => (
              <div
                key={diet.id}
                onClick={() => setSelectedDiet(diet)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedDiet.id === diet.id
                    ? 'bg-slate-900 border-teal-500/60 shadow-xl shadow-teal-500/10 ring-1 ring-teal-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <h3 className="font-bold text-white text-sm">{diet.name}</h3>
                <div className="flex items-center gap-2 mt-2 font-mono text-xs text-slate-300">
                  <span className="text-emerald-400 font-bold">{diet.calorieTarget} kcal</span>
                  <span>•</span>
                  <span>P: {diet.proteinGrams}g</span>
                  <span>•</span>
                  <span>C: {diet.carbsGrams}g</span>
                </div>
              </div>
            ))}
          </div>

          {/* Diet Detail Breakdown */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-extrabold text-white">{selectedDiet.name}</h2>
                <p className="text-xs text-slate-400">Target: {selectedDiet.calorieTarget} Daily Calories</p>
              </div>

              <button
                onClick={() => setAssignModal({ type: 'diet', planName: selectedDiet.name })}
                className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition-all flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Assign to Member</span>
              </button>
            </div>

            {/* Macro Cards */}
            <div className="grid grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Calories</span>
                <span className="text-lg font-black font-mono text-white">{selectedDiet.calorieTarget}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Protein</span>
                <span className="text-lg font-black font-mono text-emerald-400">{selectedDiet.proteinGrams}g</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Carbs</span>
                <span className="text-lg font-black font-mono text-cyan-400">{selectedDiet.carbsGrams}g</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Fats</span>
                <span className="text-lg font-black font-mono text-amber-400">{selectedDiet.fatsGrams}g</span>
              </div>
            </div>

            {/* Meals List */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Daily Meal Schedule:
              </span>
              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl overflow-hidden bg-slate-950/70">
                {selectedDiet.meals.map((meal, idx) => (
                  <div key={idx} className="p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-teal-300 block">{meal.time} — {meal.title}</span>
                      <p className="text-slate-400 mt-0.5">{meal.items}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Assign {assignModal.planName}</h3>
              <button onClick={() => setAssignModal(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Select Member:</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.memberId}>
                      {m.name} ({m.memberId})
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-slate-400 text-[11px]">
                The member will be able to access this plan in their member portal or receive a copy via WhatsApp.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

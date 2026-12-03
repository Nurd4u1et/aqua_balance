import { useCallback, useEffect, useReducer, useRef } from 'react';
import { useAuth } from './useAuth.js';
import { saveSimulation, runSimulation } from '../services/simulationService.js';

const initialState = { result: null, running: false, saving: false, saved: false, error: '', saveError: '' };

function simulationReducer(state, action) {
  switch (action.type) {
    case 'reset': return initialState;
    case 'run-start': return { ...state, running: true, saved: false, error: '', saveError: '' };
    case 'run-finish': return { ...state, running: false };
    case 'run-error': return { ...state, error: action.message };
    case 'result': return { ...state, result: action.result };
    case 'save-start': return { ...state, saving: true, saveError: '' };
    case 'save-success': return { ...state, saving: false, saved: true, saveError: '' };
    case 'save-error': return { ...state, saving: false, saved: false, saveError: action.message };
    default: return state;
  }
}

export function useSimulation(tank) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(simulationReducer, initialState);
  const runningRef = useRef(false);

  useEffect(() => { dispatch({ type: 'reset' }); }, [tank.id]);

  const saveCurrentResult = useCallback(async (simulation = state.result) => {
    if (!user || !simulation) return;
    dispatch({ type: 'save-start' });
    try {
      await saveSimulation(user.uid, tank.id, simulation, tank.tankRevision || 0);
      dispatch({ type: 'save-success' });
    } catch (writeError) {
      dispatch({ type: 'save-error', message: writeError.message });
    }
  }, [user, tank, state.result]);

  const run = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    dispatch({ type: 'run-start' });
    try {
      const payload = {
        tank: {
          volumeLiters: Number(tank.volumeLiters),
          temperature: Number(tank.temperature),
          ph: Number(tank.ph),
          filterLevel: Number(tank.filterLevel),
          waterType: tank.waterType,
        },
        stock: (tank.stock || []).map((item) => ({
          speciesId: Number.isNaN(Number(item.speciesId)) ? item.speciesId : Number(item.speciesId),
          quantity: Number(item.quantity),
        })),
      };
      const result = { ...await runSimulation(payload), tankRevision: tank.tankRevision || 0 };
      dispatch({ type: 'result', result });
      await saveCurrentResult(result);
    } catch (runError) {
      const details = runError.details ? ` ${typeof runError.details === 'string' ? runError.details : JSON.stringify(runError.details)}` : '';
      dispatch({ type: 'run-error', message: `${runError.message}${details}` });
    } finally {
      runningRef.current = false;
      dispatch({ type: 'run-finish' });
    }
  }, [tank, saveCurrentResult]);

  return {
    ...state,
    run,
    saveAgain: () => saveCurrentResult(state.result),
  };
}

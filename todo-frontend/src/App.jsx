import { useState } from 'react';
import './index.css';

// Check your .NET console to confirm the port (usually 5000, 5001, or 5032-5200 for newer .NET versions)
const API_BASE_URL = 'http://localhost:5031/api/Todo';

function App() {
  // ADVANCED useState USE-CASE: A single, comprehensive state object.
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTaskInput: ''
  });

  // Helper to partially update state
  const updateState = (updates) => {
    setState((prevState) => ({ ...prevState, ...updates }));
  };

  // 1. READ: Manual Fetch (No useEffect allowed!)
  const loadTodos = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos.');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 2. CREATE
  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTaskInput.trim()) return;
    updateState({ isLoading: true, error: null });
    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false };
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      });
      if (!response.ok) throw new Error('Failed to create todo.');
      
      const createdTodo = await response.json();
      // Update local state without re-fetching everything
      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        isLoading: false
      });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 3. UPDATE
  const toggleCompletion = async (todo) => {
    updateState({ isLoading: true, error: null });
    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };
      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      });
      if (!response.ok) throw new Error('Failed to update todo.');
      
      const updatedTodos = state.todos.map(t => t.id === todo.id ? updatedTodo : t);
      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 4. DELETE
  const deleteTodo = async (id) => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete todo.');
      
      const remainingTodos = state.todos.filter(t => t.id !== id);
      updateState({ todos: remainingTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  return (
    <div className="container">
      <h1>Advanced State Todo</h1>
      <button onClick={loadTodos} disabled={state.isLoading} className="primary-btn">
        {state.isLoading ? 'Loading...' : 'Load Data from API'}
      </button>

      {state.error && <div className="error-message">{state.error}</div>}

      <form onSubmit={addTodo} className="add-todo-form">
        <input
          type="text"
          placeholder="Add a new task..."
          value={state.newTaskInput}
          onChange={(e) => updateState({ newTaskInput: e.target.value })}
          disabled={state.isLoading}
          className="todo-input"
        />
        <button type="submit" disabled={state.isLoading || !state.newTaskInput.trim()} className="primary-btn">
          Add
        </button>
      </form>

      <ul className="todo-list">
        {state.todos.length === 0 && !state.isLoading && <li className="empty-state">No Todos loaded.</li>}
        {state.todos.map((todo) => (
          <li key={todo.id} className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={todo.isCompleted}
                onChange={() => toggleCompletion(todo)}
                disabled={state.isLoading}
              />
              <span className="checkmark"></span>
              <span className="task-text">{todo.task}</span>
            </label>
            <button onClick={() => deleteTodo(todo.id)} disabled={state.isLoading} className="delete-btn">
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;

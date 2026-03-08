import React from 'react';

import { BrowserRouter as Router } from 'react-router-dom';

import TryOnPage from './components/TryOnPage';



function App() {

  return (

    <Router>

      <div className="App">

        <TryOnPage />

      </div>

    </Router>

  );

}



export default App;
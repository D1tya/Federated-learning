import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function FederatedLearningDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentRound, setCurrentRound] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState('entropy');
  const [selectedClient, setSelectedClient] = useState(null);
  const [viewMode, setViewMode] = useState('global');
  
  // Colors for different methods
  const methodColors = {
    entropy: '#8884d8',
    margin: '#82ca9d',
    random: '#ff7300',
    least_confidence: '#0088FE'
  };
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch from our Flask server
        const response = await fetch('http://localhost:5000/api/metrics/fl_metrics_final.json');
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        setMetrics(data);
        setLoading(false);
        
        // Set the initial selectedClient if data is available
        if (data.client_metrics && data.client_metrics.entropy && data.client_metrics.entropy[0]) {
          setSelectedClient(Object.keys(data.client_metrics.entropy[0])[0]);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(`Failed to load metrics data: ${err.message}`);
        setLoading(false);
      }
    };
    
    fetchData();
    
    // Optional: Set up polling for real-time updates
    // const intervalId = setInterval(fetchData, 10000);
    // return () => clearInterval(intervalId);
  }, []);
  
  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-xl font-semibold text-gray-700">Loading metrics data...</div>
    </div>
  );
  
  if (error) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-xl font-semibold text-red-600">{error}</div>
    </div>
  );
  
  if (!metrics) return null;
  
  // Prepare data for charts based on current round and method
  const maxRound = metrics.accuracy.entropy.length;
  
  // Format data for the accuracy chart
  const accuracyChartData = metrics.accuracy.entropy.map((value, index) => {
    const round = index + 1;
    return {
      round,
      entropy: metrics.accuracy.entropy[index],
      margin: metrics.accuracy.margin[index],
      random: metrics.accuracy.random[index],
      least_confidence: metrics.accuracy.least_confidence[index],
      labeledSamples: metrics.labeled_samples[index]
    };
  });
  
  // For current round metrics
  const currentRoundData = {
    accuracy: {
      entropy: metrics.accuracy.entropy[currentRound - 1],
      margin: metrics.accuracy.margin[currentRound - 1],
      random: metrics.accuracy.random[currentRound - 1],
      least_confidence: metrics.accuracy.least_confidence[currentRound - 1],
    },
    f1: {
      entropy: metrics.f1.entropy[currentRound - 1],
      margin: metrics.f1.margin[currentRound - 1],
      random: metrics.f1.random[currentRound - 1],
      least_confidence: metrics.f1.least_confidence[currentRound - 1],
    },
    precision: {
      entropy: metrics.precision.entropy[currentRound - 1],
      margin: metrics.precision.margin[currentRound - 1],
      random: metrics.precision.random[currentRound - 1],
      least_confidence: metrics.precision.least_confidence[currentRound - 1],
    },
    recall: {
      entropy: metrics.recall.entropy[currentRound - 1],
      margin: metrics.recall.margin[currentRound - 1],
      random: metrics.recall.random[currentRound - 1],
      least_confidence: metrics.recall.least_confidence[currentRound - 1],
    },
  };
  
  // Format selected method data
  const selectedMethodData = Object.keys(currentRoundData).map(metric => ({
    name: metric,
    value: currentRoundData[metric][selectedMethod]
  }));
  
  // For client-specific data
  const clientData = metrics.client_metrics[selectedMethod] && 
                    metrics.client_metrics[selectedMethod][currentRound - 1] &&
                    selectedClient ? 
                    metrics.client_metrics[selectedMethod][currentRound - 1][selectedClient] : null;
  
  // Available clients for the selected round
  const availableClients = metrics.client_metrics[selectedMethod] && 
                           metrics.client_metrics[selectedMethod][currentRound - 1] ?
                           Object.keys(metrics.client_metrics[selectedMethod][currentRound - 1]) : [];
  
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Federated Learning Metrics Dashboard</h1>
        
        {/* Method and View Type Selector */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Method</label>
            <select 
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="entropy">Entropy Sampling</option>
              <option value="margin">Margin Sampling</option>
              <option value="random">Random Sampling</option>
              <option value="least_confidence">Least Confidence Sampling</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">View Mode</label>
            <select 
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              className="py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="global">Global Metrics</option>
              <option value="client">Client Metrics</option>
            </select>
          </div>
          
          {viewMode === 'client' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Client</label>
              <select 
                value={selectedClient || ''}
                onChange={(e) => setSelectedClient(e.target.value)}
                className="py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                {availableClients.map(client => (
                  <option key={client} value={client}>{client}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        
        {/* Round Slider */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Round: {currentRound} / {maxRound}
            </label>
            <div className="text-sm text-gray-600">
              Labeled Samples: {metrics.labeled_samples[currentRound - 1]}
            </div>
          </div>
          <input 
            type="range" 
            min="1" 
            max={maxRound} 
            value={currentRound}
            onChange={(e) => setCurrentRound(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>
        
        {/* Current Round Metrics */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            {viewMode === 'global' ? 'Global Metrics' : `Client Metrics: ${selectedClient}`} - Round {currentRound}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {viewMode === 'global' ? (
              // Global metrics cards
              Object.keys(currentRoundData).map(metric => (
                <div key={metric} className="bg-gray-50 p-4 rounded-lg shadow">
                  <div className="text-sm font-medium text-gray-500 uppercase">{metric}</div>
                  <div className="mt-1 flex justify-between items-end">
                    <div className="text-2xl font-semibold">
                      {(currentRoundData[metric][selectedMethod] * 100).toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))
            ) : (
              // Client metrics cards
              clientData ? Object.keys(clientData).map(metric => (
                <div key={metric} className="bg-gray-50 p-4 rounded-lg shadow">
                  <div className="text-sm font-medium text-gray-500 uppercase">{metric}</div>
                  <div className="mt-1 flex justify-between items-end">
                    <div className="text-2xl font-semibold">
                      {(clientData[metric] * 100).toFixed(2)}%
                    </div>
                  </div>
                </div>
              )) : <div className="col-span-4 text-center py-4">No client data available</div>
            )}
          </div>
        </div>
        
        {/* Metrics Chart */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Accuracy Across All Rounds</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={accuracyChartData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="round" />
                <YAxis />
                <Tooltip formatter={(value) => `${(value * 100).toFixed(2)}%`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="entropy"
                  stroke={methodColors.entropy}
                  name="Entropy Sampling"
                  activeDot={{ r: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="margin"
                  stroke={methodColors.margin}
                  name="Margin Sampling"
                />
                <Line
                  type="monotone"
                  dataKey="random"
                  stroke={methodColors.random}
                  name="Random Sampling"
                />
                <Line
                  type="monotone"
                  dataKey="least_confidence"
                  stroke={methodColors.least_confidence}
                  name="Least Confidence"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Data Table */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Comparison Table</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead>
                <tr>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Round
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Labeled Samples
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Entropy Accuracy
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Margin Accuracy
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Random Accuracy
                  </th>
                  <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Least Conf. Accuracy
                  </th>
                </tr>
              </thead>
              <tbody>
                {accuracyChartData.map((data, index) => (
                  <tr key={index} className={currentRound === data.round ? "bg-blue-50" : (index % 2 === 0 ? "bg-gray-50" : "bg-white")}>
                    <td className="py-2 px-4 border-b border-gray-200">{data.round}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{data.labeledSamples}</td>
                    <td className="py-2 px-4 border-b border-gray-200">{(data.entropy * 100).toFixed(2)}%</td>
                    <td className="py-2 px-4 border-b border-gray-200">{(data.margin * 100).toFixed(2)}%</td>
                    <td className="py-2 px-4 border-b border-gray-200">{(data.random * 100).toFixed(2)}%</td>
                    <td className="py-2 px-4 border-b border-gray-200">{(data.least_confidence * 100).toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
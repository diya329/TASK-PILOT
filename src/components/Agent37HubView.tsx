import React, { useState } from 'react';
import {
  Bot,
  ShieldCheck,
  Globe,
  Key,
  Code,
  CheckCircle2,
  Copy,
  ExternalLink,
  Send,
  AlertCircle,
  Info,
} from 'lucide-react';
import { Agent37Config, Task, ScheduleSettings } from '../types';
import { generateDailyTimetable } from '../utils/scheduler';

interface Agent37HubViewProps {
  config: Agent37Config;
  onUpdateConfig: (config: Agent37Config) => void;
  tasks: Task[];
  settings: ScheduleSettings;
}

export const Agent37HubView: React.FC<Agent37HubViewProps> = ({
  config,
  onUpdateConfig,
  tasks,
  settings,
}) => {
  const [endpointUrl, setEndpointUrl] = useState(config.endpointUrl);
  const [apiKeyOrSecret, setApiKeyOrSecret] = useState(config.apiKeyOrSecret);
  const [syncOnScheduleChange, setSyncOnScheduleChange] = useState(
    config.syncOnScheduleChange
  );
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'idle' | 'success' | 'failed';
    message: string;
  }>({ status: 'idle', message: '' });
  const [isTesting, setIsTesting] = useState(false);

  // Sample payload generated from real user tasks
  const currentPayload = {
    event: 'study_schedule_sync',
    timestamp: new Date().toISOString(),
    client: 'TaskPilot-Web',
    version: '1.0.0',
    appletId: '21a3749b-6d00-4dea-9a3d-731660d4b73d',
    summary: {
      totalTasks: tasks.length,
      activeTasks: tasks.filter((t) => !t.completed).length,
      completedTasks: tasks.filter((t) => t.completed).length,
      targetStudyHours: Math.round((settings.targetDailyMinutes / 60) * 10) / 10,
    },
    tasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject,
      priority: t.priority,
      deadline: t.deadline,
      estimatedMinutes: t.estimatedMinutes,
      completed: t.completed,
    })),
    dailyTimetable: generateDailyTimetable(tasks, settings).slots,
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      enabled: Boolean(endpointUrl.trim()),
      endpointUrl: endpointUrl.trim(),
      apiKeyOrSecret: apiKeyOrSecret.trim(),
      syncOnScheduleChange,
      lastSyncTimestamp: config.lastSyncTimestamp,
    });
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(currentPayload, null, 2));
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  const handleTestDispatch = async () => {
    if (!endpointUrl.trim()) {
      setTestResult({
        status: 'failed',
        message: 'No webhook endpoint specified. Enter a valid URL first.',
      });
      return;
    }

    setIsTesting(true);
    setTestResult({ status: 'idle', message: '' });

    try {
      const response = await fetch(endpointUrl.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKeyOrSecret
            ? { Authorization: `Bearer ${apiKeyOrSecret.trim()}` }
            : {}),
        },
        body: JSON.stringify(currentPayload),
      });

      if (response.ok) {
        setTestResult({
          status: 'success',
          message: `Endpoint responded successfully with HTTP ${response.status}`,
        });
        onUpdateConfig({
          ...config,
          lastSyncTimestamp: new Date().toISOString(),
        });
      } else {
        setTestResult({
          status: 'failed',
          message: `Endpoint returned HTTP status ${response.status}: ${response.statusText}`,
        });
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Network error or CORS restriction.';
      setTestResult({
        status: 'failed',
        message: `Connection failed (${errorMessage}). Note: Browsers block cross-origin requests unless the endpoint sends CORS headers.`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const isConfigured = Boolean(config.endpointUrl.trim());

  return (
    <div className="space-y-6">
      {/* Header and Honest Status Banner */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Agent37 Integration Hub
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  Optional
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500">
                Optional external agent webhook dispatch. Not required for TaskPilot to function.
              </p>
            </div>
          </div>

          {/* Connection Status indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isConfigured ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            <span className="font-semibold text-slate-700">
              {isConfigured ? 'Agent37 Configured' : 'Local Standalone Mode (Active)'}
            </span>
          </div>
        </div>
      </div>

      {/* Zero Dependency & Privacy Guarantee Box */}
      <div className="bg-emerald-50/70 rounded-2xl p-5 border border-emerald-200">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-950 space-y-1">
            <h4 className="font-bold text-sm text-emerald-900">
              Zero External Dependency Guarantee
            </h4>
            <p className="leading-relaxed">
              TaskPilot was specifically designed for students who do <strong>not</strong> have
              API keys or subscriptions. All task prioritization, timetable generation, and
              progress tracking are executed with 100% pure client-side TypeScript running inside
              your browser.
            </p>
            <p className="leading-relaxed text-emerald-800">
              You do <strong>not</strong> need to configure Agent37 to use any feature in this
              application. This section is provided strictly as an optional webhook bridge for users
              who manage their own external Agent37 service or study bot.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Optional Webhook Setup Form */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-600" />
            <span>Webhook Configuration (Optional)</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            If you have an Agent37 webhook or agent receiver URL, enter it below.
          </p>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Agent37 Webhook Endpoint URL
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="https://your-agent37-bridge.internal/v1/study-events"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-800 placeholder:text-slate-400"
                />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Leave blank if you do not have an Agent37 endpoint.
              </span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Authorization Token / Secret (Optional)
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={apiKeyOrSecret}
                  onChange={(e) => setApiKeyOrSecret(e.target.value)}
                  placeholder="Bearer token or webhook secret"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-800 placeholder:text-slate-400"
                />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Stored strictly in your local browser localStorage. Never transmitted elsewhere.
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="syncOnChange"
                checked={syncOnScheduleChange}
                onChange={(e) => setSyncOnScheduleChange(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500"
              />
              <label htmlFor="syncOnChange" className="text-slate-700 font-medium cursor-pointer">
                Automatically push event when study timetable is generated
              </label>
            </div>

            {testResult.message && (
              <div
                className={`p-3 rounded-xl border flex items-start gap-2 ${
                  testResult.status === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {testResult.status === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-xs"
              >
                Save Settings
              </button>

              <button
                type="button"
                onClick={handleTestDispatch}
                disabled={isTesting || !endpointUrl.trim()}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Payload Schema Preview */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Code className="w-4 h-4 text-indigo-600" />
                <span>Outgoing JSON Schema Preview</span>
              </h3>
              <button
                type="button"
                onClick={handleCopyPayload}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedPayload ? 'Copied!' : 'Copy JSON'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              This is the exact JSON structure generated from your current tasks and timetable:
            </p>

            <pre className="p-3 bg-slate-900 text-slate-200 text-[11px] font-mono rounded-xl overflow-x-auto max-h-72 border border-slate-800 leading-relaxed">
              {JSON.stringify(currentPayload, null, 2)}
            </pre>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Payload size: ~{Math.round(JSON.stringify(currentPayload).length / 1024)} KB</span>
            <span>Deterministic Schema • JSON v2.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

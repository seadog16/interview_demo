import './style.css';
import * as echarts from 'echarts';
import { fetchApplicantDetail, fetchApplicantSummaries } from './mockApi.ts';
import { buildDepartmentStats } from './reportUtils.ts';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('页面初始化失败');
}

app.innerHTML = `
  <main class="min-h-screen bg-slate-100 px-4 py-8 text-slate-800">
    <section class="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <header class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">申请人统计报表</h1>
          <p class="mt-1 text-sm text-slate-500">按部门汇总加班申请与工时</p>
        </div>
        <a class="text-sm text-slate-700 underline hover:text-black" href="/index.html">返回加班申请表</a>
      </header>

      <section class="mb-8">
        <h2 class="mb-3 text-base font-medium">部门加班总时长（小时）</h2>
        <div id="chart" class="h-80 w-full rounded-lg border border-slate-200" style="height: 320px; width: 100%;"></div>
      </section>

      <section>
        <h2 class="mb-3 text-base font-medium">申请人列表</h2>
        <div class="overflow-x-auto rounded-lg border border-slate-200">
          <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-4 py-3 font-medium">姓名</th>
                <th class="px-4 py-3 font-medium">工号</th>
                <th class="px-4 py-3 font-medium">部门</th>
                <th class="px-4 py-3 font-medium">申请次数</th>
                <th class="px-4 py-3 font-medium">总工时</th>
                <th class="px-4 py-3 font-medium">最近申请</th>
                <th class="px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody id="report-body" class="divide-y divide-slate-100 bg-white"></tbody>
          </table>
        </div>
      </section>
    </section>
  </main>

  <div id="detail-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/40 p-4">
    <div class="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h3 id="modal-title" class="text-lg font-semibold">申请详情</h3>
        <button id="close-modal" class="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50">关闭</button>
      </div>
      <div id="modal-content"></div>
    </div>
  </div>
`;

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`元素缺失: ${selector}`);
  }
  return element;
}

const chartElement = requireElement<HTMLDivElement>('#chart');
const reportBody = requireElement<HTMLTableSectionElement>('#report-body');
const modal = requireElement<HTMLDivElement>('#detail-modal');
const modalTitle = requireElement<HTMLHeadingElement>('#modal-title');
const modalContent = requireElement<HTMLDivElement>('#modal-content');
const closeModalButton = requireElement<HTMLButtonElement>('#close-modal');

const chart = echarts.init(chartElement, undefined, { renderer: 'canvas' });

function closeModal(): void {
  modal.classList.add('hidden');
}

function openModal(): void {
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

closeModalButton.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

async function renderReport(): Promise<void> {
  const summaries = await fetchApplicantSummaries();
  const stats = buildDepartmentStats(summaries);
  console.log(stats);
  chart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 36, right: 24, top: 24, bottom: 30 },
    xAxis: {
      type: 'category',
      data: stats.departments,
      axisLabel: { color: '#334155' },
      axisLine: { lineStyle: { color: '#cbd5e1' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#334155' },
      splitLine: { lineStyle: { color: '#e2e8f0' } },
    },
    series: [
      {
        type: 'bar',
        data: stats.totalHours,
        barMaxWidth: 48,
      },
    ],
  });

  reportBody.innerHTML = summaries
    .map(
      (item) => `
      <tr>
        <td class="px-4 py-3">${item.name}</td>
        <td class="px-4 py-3">${item.employeeId}</td>
        <td class="px-4 py-3">${item.department}</td>
        <td class="px-4 py-3">${item.requestCount}</td>
        <td class="px-4 py-3">${item.totalHours.toFixed(1)}</td>
        <td class="px-4 py-3">${item.lastApplyDate}</td>
        <td class="px-4 py-3">
          <button data-id="${item.id}" class="view-detail rounded-md border border-slate-300 px-3 py-1 text-xs hover:bg-slate-50">查看详情</button>
        </td>
      </tr>
    `,
    )
    .join('');
}

reportBody.addEventListener('click', async (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLButtonElement>('.view-detail');
  if (!button) {
    return;
  }

  const applicantId = button.dataset.id;
  if (!applicantId) {
    return;
  }

  const detail = await fetchApplicantDetail(applicantId);
  modalTitle.textContent = `${detail.name}（${detail.employeeId}）申请详情`;
  modalContent.innerHTML = `
    <div class="mb-4 grid grid-cols-3 gap-3 text-sm">
      <div class="rounded-md bg-slate-50 p-3"><p class="text-slate-500">部门</p><p class="font-medium">${detail.department}</p></div>
      <div class="rounded-md bg-slate-50 p-3"><p class="text-slate-500">申请次数</p><p class="font-medium">${detail.requestCount}</p></div>
      <div class="rounded-md bg-slate-50 p-3"><p class="text-slate-500">总工时</p><p class="font-medium">${detail.totalHours.toFixed(1)}</p></div>
    </div>
    <div class="overflow-x-auto rounded-md border border-slate-200">
      <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-3 py-2 font-medium">日期</th>
            <th class="px-3 py-2 font-medium">开始</th>
            <th class="px-3 py-2 font-medium">结束</th>
            <th class="px-3 py-2 font-medium">工时</th>
            <th class="px-3 py-2 font-medium">事由</th>
            <th class="px-3 py-2 font-medium">状态</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 bg-white">
          ${detail.records
            .map(
              (record) => `
                <tr>
                  <td class="px-3 py-2">${record.date}</td>
                  <td class="px-3 py-2">${record.startTime}</td>
                  <td class="px-3 py-2">${record.endTime}</td>
                  <td class="px-3 py-2">${record.hours.toFixed(1)}</td>
                  <td class="px-3 py-2">${record.reason}</td>
                  <td class="px-3 py-2">${record.status}</td>
                </tr>
              `,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
  openModal();
});

window.addEventListener('resize', () => chart.resize());

requestAnimationFrame(() => {
  chart.resize();
  void renderReport();
});
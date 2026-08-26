import './style.css';
import { submitOvertimeApplication } from './mockApi.ts';
import { validateOvertimeForm } from './validation.ts';
import type { OvertimeFormData } from './types.ts';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('页面初始化失败');
}

app.innerHTML = `
  <main class="min-h-screen bg-slate-100 px-4 py-8 text-slate-800">
    <section class="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <header class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">加班申请表</h1>
          <p class="mt-1 text-sm text-slate-500">请填写完整信息后提交审批</p>
        </div>
        <a class="text-sm text-slate-700 underline hover:text-black" href="/table.html">查看申请人统计报表</a>
      </header>
      <form id="overtime-form" class="space-y-4" novalidate>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label class="block">
            <span class="mb-1 block text-sm">姓名</span>
            <input id="name" name="name" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-name" class="mt-1 text-xs text-red-600"></p>
          </label>
          <label class="block">
            <span class="mb-1 block text-sm">工号</span>
            <input id="employeeId" name="employeeId" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-employeeId" class="mt-1 text-xs text-red-600"></p>
          </label>
          <label class="block">
            <span class="mb-1 block text-sm">部门</span>
            <input id="department" name="department" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-department" class="mt-1 text-xs text-red-600"></p>
          </label>
          <label class="block">
            <span class="mb-1 block text-sm">加班日期</span>
            <input id="date" name="date" type="date" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-date" class="mt-1 text-xs text-red-600"></p>
          </label>
          <label class="block">
            <span class="mb-1 block text-sm">开始时间</span>
            <input id="startTime" name="startTime" type="time" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-startTime" class="mt-1 text-xs text-red-600"></p>
          </label>
          <label class="block">
            <span class="mb-1 block text-sm">结束时间</span>
            <input id="endTime" name="endTime" type="time" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring" />
            <p id="error-endTime" class="mt-1 text-xs text-red-600"></p>
          </label>
        </div>
        <label class="block">
          <span class="mb-1 block text-sm">加班事由</span>
          <textarea id="reason" name="reason" rows="4" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none ring-slate-300 focus:ring"></textarea>
          <p id="error-reason" class="mt-1 text-xs text-red-600"></p>
        </label>
        <div class="flex items-center gap-3">
          <button id="submit-btn" type="submit" class="rounded-md bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-black">提交申请</button>
          <p id="submit-message" class="text-sm"></p>
        </div>
      </form>
    </section>
  </main>
`;

const form = document.querySelector<HTMLFormElement>('#overtime-form');
const submitMessage = document.querySelector<HTMLParagraphElement>('#submit-message');
const submitButton = document.querySelector<HTMLButtonElement>('#submit-btn');

if (!form || !submitMessage || !submitButton) {
  throw new Error('表单元素缺失');
}

const fields: Array<keyof OvertimeFormData> = ['name', 'employeeId', 'department', 'date', 'startTime', 'endTime', 'reason'];

function readFormData(formElement: HTMLFormElement): OvertimeFormData {
  const formData = new FormData(formElement);
  return {
    name: String(formData.get('name') ?? '').trim(),
    employeeId: String(formData.get('employeeId') ?? '').trim(),
    department: String(formData.get('department') ?? '').trim(),
    date: String(formData.get('date') ?? '').trim(),
    startTime: String(formData.get('startTime') ?? '').trim(),
    endTime: String(formData.get('endTime') ?? '').trim(),
    reason: String(formData.get('reason') ?? '').trim(),
  };
}

function clearErrors(): void {
  for (const field of fields) {
    const errorElement = document.querySelector<HTMLParagraphElement>(`#error-${field}`);
    const inputElement = document.querySelector<HTMLElement>(`#${field}`);
    if (errorElement) {
      errorElement.textContent = '';
    }
    inputElement?.classList.remove('border-red-500');
  }
}

function showErrors(data: Partial<Record<keyof OvertimeFormData, string>>): void {
  for (const field of fields) {
    const message = data[field];
    if (!message) {
      continue;
    }

    const errorElement = document.querySelector<HTMLParagraphElement>(`#error-${field}`);
    const inputElement = document.querySelector<HTMLElement>(`#${field}`);
    if (errorElement) {
      errorElement.textContent = message;
    }
    inputElement?.classList.add('border-red-500');
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();
  submitMessage.textContent = '';
  submitMessage.className = 'text-sm';

  const payload = readFormData(form);
  const errors = validateOvertimeForm(payload);

  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    submitMessage.textContent = '提交失败，请先修正表单中的错误';
    submitMessage.classList.add('text-red-600');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = '提交中...';

  try {
    const result = await submitOvertimeApplication(payload);
    form.reset();
    submitMessage.textContent = `${result.message}（申请编号：${result.id}）`;
    submitMessage.classList.add('text-emerald-600');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = '提交申请';
  }
});

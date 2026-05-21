import toast from 'react-hot-toast';

function ExportButton({ data, filename, columns }) {
  const handleExport = () => {
    try {
      if (!data || data.length === 0) { toast.error('No data to export'); return; }
      const headers = columns.map((c) => c.label).join(',');
      const rows = data.map((row) =>
        columns.map((c) => {
          let val = c.accessor.split('.').reduce((obj, key) => obj?.[key], row) ?? '';
          if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
            val = `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        }).join(',')
      );
      const csv = [headers, ...rows].join('\n');
      const bom = '\uFEFF';
      const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename || 'export'}_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success('Exported successfully');
    } catch (err) { toast.error('Export failed'); }
  };

  return (
    <button onClick={handleExport} className="btn-outline">
      Download CSV
    </button>
  );
}

export default ExportButton;

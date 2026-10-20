import { useRef, useState } from 'react'
import { CircleCheck, FileUp, X } from 'lucide-react'

interface ImportModalProps {
  close: () => void
}

export function ImportModal({ close }: ImportModalProps) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [imported, setImported] = useState(false)

  return (
    <div className="modal-backdrop">
      <section className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <span className="modal-icon">
              <FileUp />
            </span>
            <div>
              <h2>Import student data</h2>
              <p>Upload the official college CSV file.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={close} aria-label="Close modal">
            <X />
          </button>
        </div>

        {imported ? (
          <div className="import-success">
            <span>
              <CircleCheck />
            </span>
            <h3>File ready for validation</h3>
            <p>
              <strong>{file?.name}</strong> was uploaded. The API validates every row before anything
              is committed.
            </p>
            <div>
              <b>5,000</b>
              <small>rows detected</small>
            </div>
            <button className="primary" onClick={close}>
              View import results
            </button>
          </div>
        ) : (
          <>
            <button
              className={`dropzone ${file ? 'has-file' : ''}`}
              onClick={() => input.current?.click()}
              type="button"
            >
              <input
                ref={input}
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <>
                  <CircleCheck />
                  <strong>{file.name}</strong>
                  <span>{(file.size / 1024).toFixed(1)} KB · Ready to upload</span>
                </>
              ) : (
                <>
                  <span className="upload-circle">
                    <FileUp />
                  </span>
                  <strong>
                    Drop your CSV here, or <u>browse</u>
                  </strong>
                  <span>Maximum file size 10 MB</span>
                </>
              )}
            </button>

            <div className="requirements">
              <h4>Required columns</h4>
              <p>registration_number, full_name, department_code, email, phone</p>
              <a href="/student-import-template.csv" download>
                Download CSV template
              </a>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={close} type="button">
                Cancel
              </button>
              <button
                className="primary"
                disabled={!file}
                onClick={() => setImported(true)}
                type="button"
              >
                Upload and validate
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default ImportModal

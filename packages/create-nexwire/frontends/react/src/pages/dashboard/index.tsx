import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Datepicker from "@/components/Datepicker";
import Input from "@/components/Input";
import InputGroup from "@/components/InputGroup";
import Modal, { type ModalHandle } from "@/components/Modal";
import Pagebar from "@/components/Pagebar";
import Select from "@/components/Select";
import Radio from "@/components/Radio";
import Spinner from "@/components/Spinner";
import Switch from "@/components/Switch";
import TextArea from "@/components/TextArea";
import Toast, { type ToastHandle } from "@/components/Toast";
import DataTable from "@/components/datatable";
import DataTableSkeleton from "@/components/datatable/DataTableSkeleton";

const options = [
  { id: 1, title: "Option one" },
  { id: 2, title: "Option two" },
  { id: 3, title: "Option three" },
];

const rows = [
  { id: 1, name: "Niyamul", role: "Admin" },
  { id: 2, name: "Hasan", role: "User" },
  { id: 3, name: "Sami", role: "Editor" },
  { id: 3, name: "Sami", role: "Editor" },
];

export default function Dashboard() {
  const modalRef = useRef<ModalHandle>(null);
  const toastRef = useRef<ToastHandle>(null);
  const [select, setSelect] = useState<any>("");
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [agree, setAgree] = useState(false);
  const [sw, setSw] = useState(false);
  const [gender, setGender] = useState("male");
  const [group, setGroup] = useState("");
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState<any>({
    data: rows,
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: rows.length,
    from: 1,
    to: rows.length,
  });

  useEffect(() => { document.title = "Dashboard | nexwire"; }, []);

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Dashboard" />

      <div className="row g-2 mb-2">
        <div className="col-12 col-xl-6">
          <div className="card border shadow-sm h-100">
            <div className="card-header fw-semibold">Form components</div>
            <div className="card-body">
              <div className="row g-2">
                <div className="col-md-6">
                  <Select label="Sample Select" options={options} value={select} onChange={setSelect} placeholder="Select option" />
                </div>
                <div className="col-md-6">
                  <Datepicker label="Date" value={date} onChange={setDate} />
                </div>
                <div className="col-md-6">
                  <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Type name" />
                </div>
                <div className="col-md-6">
                  <InputGroup label="Input Group" value={group} onChange={(e) => setGroup(e.target.value)} calcdata={group ? group.toUpperCase() : ""} placeholder1="Auto" />
                </div>
                <div className="col-12">
                  <TextArea label="Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write note" maxLength={120} />
                </div>
                <div className="col-md-6">
                  <Checkbox id="agree" label="I agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                </div>
                <div className="col-md-6">
                  <Switch text="Active" blank="Inactive" checked={sw} onChange={(e) => setSw(e.target.checked)} />
                </div>
                <div className="col-md-6">
                  <div className="d-flex gap-3">
                    <Radio id="male" name="gender" label="Male" value="male" checked={gender === "male"} onChange={() => setGender("male")} />
                    <Radio id="female" name="gender" label="Female" value="female" checked={gender === "female"} onChange={() => setGender("female")} />
                  </div>
                  <div className="small text-muted mt-1">Selected: {gender}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-6">
          <div className="card border shadow-sm h-100">
            <div className="card-header fw-semibold">Actions / overlays</div>
            <div className="card-body d-flex gap-2 flex-wrap align-items-start">
              <Button className="btn btn-primary" label="Open modal" onClick={() => modalRef.current?.open()} />
              <Button className="btn btn-success" label="Show toast" onClick={() => toastRef.current?.toastme("Saved successfully", "success")} />
              <Button className="btn btn-outline-secondary" label={loading ? "Stop loading" : "Show spinner"} onClick={() => setLoading((v) => !v)} />
            </div>
            <div className="card-body border-top" style={{ minHeight: 120 }}>
              {loading ? <Spinner text="Loading..." /> : <div className="text-muted">Spinner preview area</div>}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <div className="mb-2 fw-semibold">DataTable</div>
        <DataTable
          data={tableData}
          option={[10, 25, 50]}
          search=""
          onRemove={(ids) => alert("remove: " + ids.join(","))}
          thead={<><th>Name</th><th>Role</th></>}
          renderRow={(row) => (<><td>{row.name}</td><td>{row.role}</td></>)}
        />
      </div>

      <div className="mb-2">
        <div className="mb-2 fw-semibold">DataTable skeleton</div>
        <DataTableSkeleton col={4} row={3} />
      </div>

      <Modal id="demoModal" title="Demo modal" ref={modalRef} footer={<Button className="btn btn-secondary" label="Close" onClick={() => modalRef.current?.close()} />}>
        <p className="mb-0">This modal is rendered from the React Modal component.</p>
      </Modal>
      <Toast ref={toastRef} />
    </div>
  );
}

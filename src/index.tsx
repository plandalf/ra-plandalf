import { useState } from "react";
import {
  useInput,
  useFieldValue,
  Authenticated,
  CanAccess,
  AccessDenied,
  Edit,
  SimpleForm,
  TextInput,
  SelectInput,
  BooleanInput,
  useAuthProvider,
  Toolbar,
  SaveButton,
  required,
} from "react-admin";
import { Stack, Typography, TextField } from "@mui/material";
import {
  type Kind,
  type Values,
  validate,
  read,
  settings,
  controls,
  names,
  descriptions,
  note,
  timerHelp,
} from "./options.js";

type Props = { source: string; label?: string };
function Input({ source, label, kind }: Props & { kind: Kind }) {
  const { id, field, fieldState, formState } = useInput({
    source,
    format: (value) => value,
    validate: (value) => Object.values(validate(kind, value ?? {}).errors)[0],
  });
  // Edits to secondary controls must survive until a link is supplied.
  const [draft, setDraft] = useState<Values>({});
  const values = read(kind, field.value ?? draft);
  const errors = validate(kind, values).errors;
  return (
    <Stack
      component="fieldset"
      spacing={2}
      sx={{ border: 0, p: 0, m: 0, my: 2, width: "100%", minWidth: 0 }}
    >
      <Typography component="legend" variant="h6">
        {label ?? names[kind]}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {descriptions[kind]}
      </Typography>
      {controls[kind].map(({ key, title, choices, help }, i) => {
        const problem =
          (fieldState.isTouched ||
            fieldState.invalid ||
            formState.isSubmitted) &&
          errors[key];
        return (
          <TextField
            key={key}
            id={id + "-" + key}
            name={field.name + "." + key}
            label={title}
            value={values[key]}
            inputRef={i === 0 ? field.ref : undefined}
            fullWidth
            select={!!choices}
            slotProps={
              choices
                ? { select: { native: true }, inputLabel: { shrink: true } }
                : undefined
            }
            onBlur={field.onBlur}
            onChange={(event) => {
              const next = { ...values, [key]: event.target.value };
              setDraft(next);
              field.onChange(validate(kind, next).data ? next : null);
            }}
            error={!!problem}
            helperText={problem || help}
          >
            {choices &&
              Object.entries(choices).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
          </TextField>
        );
      })}
    </Stack>
  );
}

function Summary({ source, kind }: Props & { kind: Kind }) {
  const value = useFieldValue({ source });
  const { data, errors } = validate(kind, value ?? {});
  if (!data || Object.keys(errors).length) return null;
  return (
    <span
      style={{
        display: "inline-block",
        background: "#edf7f6",
        color: "#12645e",
        padding: "12px 16px",
        borderRadius: 4,
      }}
    >
      {data.label || data.link || data.timer}
    </span>
  );
}
export const BuyInput = (p: Props) => <Input {...p} kind="buy" />;
export const CheckoutInput = (p: Props) => <Input {...p} kind="inline" />;
export const TimerInput = (p: Props) => <Input {...p} kind="timer" />;
export const BuyField = (p: Props) => <Summary {...p} kind="buy" />;
export const CheckoutField = (p: Props) => <Summary {...p} kind="inline" />;
export const TimerField = (p: Props) => <Summary {...p} kind="timer" />;

function hostError(value: string) {
  try {
    settings({ host: value ?? "" });
  } catch (e) {
    return (e as Error).message;
  }
}
export function PlandalfSettings() {
  const auth = useAuthProvider();
  if (!auth?.canAccess) return <AccessDenied />;
  return (
    <Authenticated>
      <CanAccess
        resource="plandalf"
        action="edit"
        accessDenied={<AccessDenied />}
      >
        <Edit
          resource="plandalf"
          id="1"
          title="Plandalf settings"
          redirect={false}
          mutationMode="pessimistic"
          actions={false}
        >
          <SimpleForm
            toolbar={
              <Toolbar>
                <SaveButton />
              </Toolbar>
            }
          >
            <TextInput
              source="host"
              label="Plandalf host"
              defaultValue="admin.plandalf.dev"
              validate={hostError}
              helperText={timerHelp}
              fullWidth
            />
            <SelectInput
              source="mode"
              label="Mode"
              choices={[
                { id: "live", name: "Live" },
                { id: "test", name: "Test" },
              ]}
              defaultValue="live"
              validate={required()}
              helperText={note}
              fullWidth
            />
            <BooleanInput
              source="everywhere"
              label="Load on every page"
              defaultValue={false}
            />
          </SimpleForm>
        </Edit>
      </CanAccess>
    </Authenticated>
  );
}

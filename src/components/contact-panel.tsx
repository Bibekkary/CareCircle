"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createContactAction,
  deleteContactAction,
  updateContactAction,
  type ContactFormState,
} from "@/app/actions/contacts";
import {
  Button,
  Card,
  FieldError,
  FormError,
  Label,
  TextArea,
  TextInput,
} from "@/components/ui";

export type ContactItem = {
  id: string;
  name: string;
  role: string;
  phone: string | null;
  notes: string | null;
};

const initialState: ContactFormState = {};
const ROLE_SUGGESTIONS = ["Doctor", "Pharmacy", "Neighbour"];

function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function ContactPanel({
  circleId,
  contacts,
}: {
  circleId: string;
  contacts: ContactItem[];
}) {
  const [state, action, pending] = useActionState(
    createContactAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state.ok]);

  return (
    <div className="space-y-4">
      {contacts.length === 0 ? (
        <Card>
          <h2 className="text-lg font-semibold">No contacts yet</h2>
          <p className="mt-2 text-base leading-7 text-slate-600">
            Save the doctor, pharmacy, or a neighbour so everyone can find them
            quickly.
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => nameRef.current?.focus()}
          >
            Add the first contact
          </Button>
        </Card>
      ) : (
        <ul className="space-y-3">
          {contacts.map((contact) => (
            <li key={contact.id}>
              <ContactCard circleId={circleId} contact={contact} />
            </li>
          ))}
        </ul>
      )}

      <Card>
        <h2 className="text-lg font-semibold">Add contact</h2>
        <form
          ref={formRef}
          action={action}
          className="mt-4 space-y-4"
          noValidate
        >
          <input type="hidden" name="circleId" value={circleId} />
          <FormError message={state.error} />
          <div>
            <Label htmlFor="contact-name">Name</Label>
            <TextInput
              ref={nameRef}
              id="contact-name"
              name="name"
              required
              maxLength={80}
            />
            <FieldError
              id="contact-name-error"
              message={state.fieldErrors?.name}
            />
          </div>
          <div>
            <Label htmlFor="contact-role">Role</Label>
            <TextInput
              id="contact-role"
              name="role"
              required
              maxLength={80}
              list="role-suggestions"
            />
            <datalist id="role-suggestions">
              {ROLE_SUGGESTIONS.map((role) => (
                <option key={role} value={role} />
              ))}
            </datalist>
            <FieldError
              id="contact-role-error"
              message={state.fieldErrors?.role}
            />
          </div>
          <div>
            <Label htmlFor="contact-phone">Phone (optional)</Label>
            <TextInput
              id="contact-phone"
              name="phone"
              type="tel"
              maxLength={40}
            />
          </div>
          <div>
            <Label htmlFor="contact-notes">Notes (optional)</Label>
            <TextArea id="contact-notes" name="notes" maxLength={500} />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Adding contact..." : "Add contact"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

function ContactCard({
  circleId,
  contact,
}: {
  circleId: string;
  contact: ContactItem;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <Card>
      <h3 className="text-base font-semibold">{contact.name}</h3>
      <p className="mt-1 text-sm text-slate-600">{contact.role}</p>
      {contact.phone ? (
        <p className="mt-2">
          <a
            href={telHref(contact.phone)}
            className="inline-flex min-h-11 items-center text-base font-medium text-indigo-700 underline"
          >
            Call {contact.phone}
          </a>
        </p>
      ) : null}
      {contact.notes ? (
        <p className="mt-2 text-sm leading-6 text-slate-600">{contact.notes}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setEditing((value) => !value)}
        >
          {editing ? "Close" : "Edit"}
        </Button>
        <form action={deleteContactAction}>
          <input type="hidden" name="contactId" value={contact.id} />
          <Button type="submit" variant="secondary">
            Delete
          </Button>
        </form>
      </div>
      {editing ? (
        <EditContactForm
          circleId={circleId}
          contact={contact}
          onSaved={() => setEditing(false)}
        />
      ) : null}
    </Card>
  );
}

function EditContactForm({
  circleId,
  contact,
  onSaved,
}: {
  circleId: string;
  contact: ContactItem;
  onSaved: () => void;
}) {
  const [state, action, pending] = useActionState(
    updateContactAction,
    initialState,
  );

  useEffect(() => {
    if (state.ok) {
      onSaved();
    }
  }, [state.ok, onSaved]);

  return (
    <form action={action} className="mt-4 space-y-3" noValidate>
      <input type="hidden" name="circleId" value={circleId} />
      <input type="hidden" name="contactId" value={contact.id} />
      <FormError message={state.error} />
      <div>
        <Label htmlFor={`edit-contact-name-${contact.id}`}>Name</Label>
        <TextInput
          id={`edit-contact-name-${contact.id}`}
          name="name"
          defaultValue={contact.name}
          required
          maxLength={80}
        />
      </div>
      <div>
        <Label htmlFor={`edit-contact-role-${contact.id}`}>Role</Label>
        <TextInput
          id={`edit-contact-role-${contact.id}`}
          name="role"
          defaultValue={contact.role}
          required
          maxLength={80}
        />
      </div>
      <div>
        <Label htmlFor={`edit-contact-phone-${contact.id}`}>
          Phone (optional)
        </Label>
        <TextInput
          id={`edit-contact-phone-${contact.id}`}
          name="phone"
          type="tel"
          defaultValue={contact.phone ?? ""}
          maxLength={40}
        />
      </div>
      <div>
        <Label htmlFor={`edit-contact-notes-${contact.id}`}>
          Notes (optional)
        </Label>
        <TextArea
          id={`edit-contact-notes-${contact.id}`}
          name="notes"
          defaultValue={contact.notes ?? ""}
          maxLength={500}
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

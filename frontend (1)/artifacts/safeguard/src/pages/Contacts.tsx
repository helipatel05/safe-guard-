import { useState } from "react";
import { Plus, Pencil, Trash2, Phone, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListContacts,
  useCreateContact,
  useUpdateContact,
  useDeleteContact,
  getListContactsQueryKey,
  getGetDashboardSummaryQueryKey,
  type Contact,
} from "@workspace/api-client-react";
import { AppHeader } from "@/components/AppHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface FormState {
  name: string;
  phone: string;
  relation: string;
  isPrimary: boolean;
}

const empty: FormState = {
  name: "",
  phone: "",
  relation: "",
  isPrimary: false,
};

export default function Contacts() {
  const { data: contacts, isLoading } = useListContacts();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const create = useCreateContact();
  const update = useUpdateContact();
  const remove = useDeleteContact();

  function openNew() {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  }

  function openEdit(c: Contact) {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      relation: c.relation,
      isPrimary: c.isPrimary,
    });
    setOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.phone.trim() || !form.relation.trim()) {
      toast({
        title: "Missing fields",
        description: "Name, phone and relation are required",
        variant: "destructive",
      });
      return;
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, data: form });
      } else {
        await create.mutateAsync({ data: form });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() }),
        queryClient.invalidateQueries({
          queryKey: getGetDashboardSummaryQueryKey(),
        }),
      ]);
      setOpen(false);
      toast({ title: editing ? "Contact updated" : "Contact added" });
    } catch (err) {
      toast({
        title: "Could not save",
        description: err instanceof Error ? err.message : "",
        variant: "destructive",
      });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this contact?")) return;
    try {
      await remove.mutateAsync({ id });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() }),
        queryClient.invalidateQueries({
          queryKey: getGetDashboardSummaryQueryKey(),
        }),
      ]);
      toast({ title: "Contact removed" });
    } catch (err) {
      toast({
        title: "Could not delete",
        description: err instanceof Error ? err.message : "",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 to-white pb-20">
      <AppHeader />
      <main className="mx-auto max-w-md px-4 pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Emergency contacts
            </h1>
            <p className="text-xs text-muted-foreground">
              People we'll reach when you tap SOS
            </p>
          </div>
          <Button
            size="sm"
            onClick={openNew}
            data-testid="button-add-contact"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : !contacts || contacts.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              No contacts yet. Add at least one trusted person.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2" data-testid="list-contacts">
            {contacts.map((c) => (
              <Card key={c.id} data-testid={`card-contact-${c.id}`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate flex items-center gap-1">
                        {c.name}
                        {c.isPrimary && (
                          <Star
                            className="h-3.5 w-3.5 fill-primary text-primary"
                            aria-label="Primary"
                          />
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {c.relation} • {c.phone}
                      </p>
                    </div>
                    <a
                      href={`tel:${c.phone}`}
                      className="rounded-lg bg-primary text-primary-foreground p-2"
                      data-testid={`button-contact-call-${c.id}`}
                      aria-label="Call"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(c)}
                      data-testid={`button-edit-${c.id}`}
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(c.id)}
                      data-testid={`button-delete-${c.id}`}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="dialog-contact-form">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit contact" : "New emergency contact"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                data-testid="input-name"
                placeholder="Mom"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone (with country code)</Label>
              <Input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
                data-testid="input-phone"
                placeholder="+919876543210"
              />
            </div>
            <div>
              <Label htmlFor="relation">Relation</Label>
              <Input
                id="relation"
                value={form.relation}
                onChange={(e) =>
                  setForm({ ...form, relation: e.target.value })
                }
                data-testid="input-relation"
                placeholder="Mother / Friend / Brother"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium">Primary contact</p>
                <p className="text-xs text-muted-foreground">
                  Auto-message this person on SOS
                </p>
              </div>
              <Switch
                checked={form.isPrimary}
                onCheckedChange={(v) =>
                  setForm({ ...form, isPrimary: v })
                }
                data-testid="switch-primary"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={create.isPending || update.isPending}
              data-testid="button-save-contact"
            >
              {create.isPending || update.isPending
                ? "Saving..."
                : editing
                  ? "Update"
                  : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

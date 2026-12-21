"use client";

import { ConfirmationModal, FormSubmit, useDocumentInfo, useEditDepth, useForm, useFormModified, useHotkey, useModal, useOperation } from "@payloadcms/ui";
import { useId, useRef } from "react";

/**
 * Botón «Guardar» para contenido sin borrador. Al editar algo que ya está en el sitio pide
 * confirmación antes de guardar (se publica de inmediato). Al crear, guarda directo.
 * Mantiene el atajo Ctrl/Cmd+S y el mismo id (`action-save`) que el botón de Payload.
 */
export function ConfirmSave() {
  const { uploadStatus } = useDocumentInfo();
  const { submit } = useForm();
  const modified = useFormModified();
  const operation = useOperation();
  const editDepth = useEditDepth();
  const { openModal, closeModal } = useModal();
  const slug = `confirmar-guardado-${useId().replace(/:/g, "")}`;
  const ref = useRef<HTMLButtonElement>(null);
  const disabled = (operation === "update" && !modified) || uploadStatus === "uploading";

  useHotkey({ cmdCtrlKey: true, editDepth, keyCodes: ["s"] }, (e) => {
    e.preventDefault();
    e.stopPropagation();
    ref.current?.click();
  });

  const save = () => void submit();
  const onClick = () => {
    if (uploadStatus === "uploading") return;
    if (operation === "update") openModal(slug);
    else save();
  };

  return (
    <>
      <FormSubmit buttonId="action-save" disabled={disabled} onClick={onClick} ref={ref} size="medium" type="button">
        Guardar
      </FormSubmit>
      <ConfirmationModal
        modalSlug={slug}
        heading="¿Guardar y publicar ahora?"
        body="Esta sección no tiene borrador: al guardar, el cambio se ve en el sitio de inmediato."
        confirmLabel="Sí, guardar"
        cancelLabel="Cancelar"
        onConfirm={() => {
          closeModal(slug);
          save();
        }}
      />
    </>
  );
}

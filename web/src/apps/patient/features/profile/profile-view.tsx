"use client";

import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { DescriptionList } from "@/shared/ui/description-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { bilingual } from "@/shared/lib/format";
import { useProfile } from "@/apps/patient/lib/queries";

/** The patient's own details. The clinic keeps them up to date. */
export function ProfileView() {
  const { data } = useProfile();
  if (!data) return <Spinner />;
  return (
    <>
      <PageHeader
        title="Profile"
        description="To change these, ask your clinic."
      />
      <Card>
        <CardHeader title="Your details" />
        <CardBody>
          <DescriptionList
            items={[
              { label: "Name", value: bilingual(data.name, data.nameBN) },
              { label: "Mobile", value: data.mobile },
              { label: "Division", value: data.division },
              { label: "District", value: data.district },
              {
                label: "Address",
                value: data.address
                  ? bilingual(data.address, data.addressBN)
                  : null,
              },
            ]}
          />
        </CardBody>
      </Card>
    </>
  );
}

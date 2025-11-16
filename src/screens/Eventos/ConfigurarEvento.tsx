import { Box, Tabs } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import CarrerasTab from "./tabs/CarrerasTab";
import TarifasTab from "./tabs/TarifasTab";
import RequisitosTab from "./tabs/RequisitosTab";
import { Colors } from "@/theme/Colors";

export default function ConfigurarEvento() {
  const { id } = useParams();

  return (
    <Box bg={Colors.pageBgColor} minH="100vh" p={6}>
      <Tabs.Root defaultValue="carreras">
        <Tabs.List>
          <Tabs.Trigger value="carreras">Carreras</Tabs.Trigger>
          <Tabs.Trigger value="tarifas">Tarifas</Tabs.Trigger>
          <Tabs.Trigger value="requisitos">Requisitos</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="carreras">
          <CarrerasTab id={id!} />
        </Tabs.Content>

        <Tabs.Content value="tarifas">
          <TarifasTab id={id!} />
        </Tabs.Content>

        <Tabs.Content value="requisitos">
          <RequisitosTab id={id!} />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
}

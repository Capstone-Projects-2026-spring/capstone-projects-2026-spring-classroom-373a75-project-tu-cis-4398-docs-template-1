import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#d2e6f8"
  },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 40,
    marginBottom: 50,
  },

  title: {
    fontSize: 24,
    textAlign: "center",
    fontFamily: "Helvetica",
    fontWeight: "600",
    backgroundColor: "#e6f0fa",
    borderRadius: 25,
    borderColor: "#7daee2",
    borderWidth: 4,
    padding: 10,
    marginBottom: 20,
    maxWidth: "90%",
  },

  card: {
    backgroundColor: "#e6f0fa",
    borderRadius: 25,
    borderColor: "#7daee2",
    borderWidth: 4,
    width: "100%",
    padding: 16,
    marginBottom: 16,
  },

  name: {
    fontSize: 20,
    fontWeight: "600",
    fontFamily: "Helvetica",
    color: "#3e3e3e",
  },

  email: {
    color: "gray",
    marginTop: 5,
    fontFamily: "Helvetica",
    color: "#3e3e3e",
    fontSize: 18,
  },

  role: {
    marginTop: 10,
    color: "gray",
    marginTop: 5,
    fontFamily: "Helvetica",
    color: "#3e3e3e",
    fontSize: 18,
  },

  section: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Helvetica",
    backgroundColor: "#e6f0fa",
    borderRadius: 25,
    borderColor: "#7daee2",
    borderWidth: 4,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 12,
    alignSelf: "flex-start",
  },

   button: {
    backgroundColor: "#5a99dd",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderColor: "#5a99dd",
    borderWidth: 1,
    minWidth: 100,
    alignItems: "center",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  buttonText: {
    color: "white",
    fontWeight: "600",
    textAlign: "center"
  },

  Logoutbutton: {
    backgroundColor: "#dc0d0d",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderColor: "#dc0d0d",
    borderWidth: 1,
    minWidth: 100,
    alignItems: "center",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "60%",
    gap: 15,
    marginTop: 10,
    marginBottom: 20,
    width: "100%",
  },

  selectedCard: {
    backgroundColor: "#e6f0fa",
    borderRadius: 25,
    borderColor: "#7daee2",
    borderWidth: 4,
    width: "100%",
    padding: 16,
    marginTop: 12,
    gap: 10,
  },

  selectedCardTitle: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Helvetica",
    color: "#3e3e3e",
    marginBottom: 4,
  },
  childSelectionContainer: {
    justifyContent: "flex-start",
    backgroundColor: "#d2e6f8",
    paddingHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#e6f0fa",
    borderRadius: 25,
    borderColor: "#7daee2",
    borderWidth: 4,
    width: "80%",
    padding: 10,
  },
  childButton: {
    backgroundColor: "#d2e6f8",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderColor: "#5a99dd",
    borderWidth: 1,
    minWidth: 100,
    alignItems: "center",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 10,
  },
  childButtonText: {
    fontSize: 16,
    textAlign: "center",
    color: "#3e3e3e",
    fontFamily: "Helvetica",
  },

  navtab: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    tintColor: "#000000",
    width: 50,
    height: 50,
  },

});
import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5"
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20
  },

  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 25
  },

  name: {
    fontSize: 20,
    fontWeight: "bold"
  },

  email: {
    color: "gray",
    marginTop: 5
  },

  role: {
    marginTop: 10,
    fontWeight: "600",
    color: "#444"
  },

  section: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 10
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
    borderColor: "#000101",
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
    marginTop: 20,
    width: "100%",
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
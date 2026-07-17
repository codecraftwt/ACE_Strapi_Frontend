import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import config from "../config";

export default function usePermissions() {
  const [permissions, setPermissions] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPermissions = useCallback(async () => {
    const token = localStorage.getItem("jwt");

    if (!token) {
      setCurrentUser(null);
      setPermissions(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      /*
       * Step 1: Fetch the logged-in user with their role.
       */
      const userResponse = await axios.get(
        `${config.BASE_URL}/api/users/me?populate=role`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const user = userResponse.data;
      const role = user.role;

      console.log("[usePermissions] Current user:", user);
      console.log("[usePermissions] Current role:", role);

      if (!role?.id) {
        console.error(
          "[usePermissions] Role was not returned for the current user."
        );

        setCurrentUser(user);
        setPermissions(null);
        return;
      }

      /*
       * Step 2: Fetch permissions belonging to this particular role.
       */
      const roleResponse = await axios.get(
        `${config.BASE_URL}/api/users-permissions/roles/${role.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const roleData = roleResponse.data?.role;
      const rolePermissions = roleData?.permissions || {};

      console.log("[usePermissions] Role details:", roleData);
      console.log("[usePermissions] Role permissions:", rolePermissions);

      setCurrentUser({
        ...user,
        role: roleData || role,
      });

      setPermissions(rolePermissions);

      /*
       * Store the correctly populated user.
       */
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...user,
          role: roleData || role,
        })
      );
    } catch (error) {
      console.error(
        "[usePermissions] Permission fetch failed:",
        error.response?.status,
        error.response?.data || error.message
      );

      setCurrentUser(null);
      setPermissions(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const can = useCallback(
    (contentType, action) => {
      if (!permissions) {
        return false;
      }

      /*
       * Depending on the Strapi version, permissions may be stored under:
       *
       * api::student.student
       * api::faculty-leave.faculty-leave
       *
       * rather than:
       *
       * api::student
       * api::faculty-leave
       */
      const permissionKey = Object.keys(permissions).find(
        (key) =>
          key === contentType ||
          key.startsWith(`${contentType}.`) ||
          key.includes(contentType)
      );

      if (!permissionKey) {
        console.log(
          `[usePermissions] Permission key not found for "${contentType}".`,
          Object.keys(permissions)
        );

        return false;
      }

      const permissionEntry = permissions[permissionKey];
      const controllers = permissionEntry?.controllers || {};

      for (const controllerActions of Object.values(controllers)) {
        const actionPermission = controllerActions?.[action];

        if (actionPermission) {
          const enabled = actionPermission.enabled === true;

          console.log(
            `[usePermissions] ${permissionKey}.${action}:`,
            enabled ? "GRANTED" : "DENIED"
          );

          return enabled;
        }
      }

      console.log(
        `[usePermissions] Action "${action}" not found for "${permissionKey}".`
      );

      return false;
    },
    [permissions]
  );

  const canCreate = useCallback(
    (contentType) => can(contentType, "create"),
    [can]
  );

  const canRead = useCallback(
    (contentType) =>
      can(contentType, "find") || can(contentType, "findOne"),
    [can]
  );

  const canUpdate = useCallback(
    (contentType) => can(contentType, "update"),
    [can]
  );

  const canDelete = useCallback(
    (contentType) => can(contentType, "delete"),
    [can]
  );

  return {
    currentUser,
    role: currentUser?.role || null,
    permissions,
    loading,
    can,
    canCreate,
    canRead,
    canUpdate,
    canDelete,
    refreshPermissions: fetchPermissions,
  };
}
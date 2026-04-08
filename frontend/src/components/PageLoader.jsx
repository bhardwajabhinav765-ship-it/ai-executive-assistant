import { motion } from "framer-motion";

function PageLoader() {
  return (
    <div className="page-loader">
      <motion.div
        className="page-loader-ring"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

export default PageLoader;
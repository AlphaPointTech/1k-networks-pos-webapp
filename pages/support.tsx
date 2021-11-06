import Page from "../layouts/Page";

const SupportPage = () => {
  return (
    <Page>
      <div className="p-sm">
        <div className="grid gutter-between">
          <div>
            <h1 className="lg semi-bold">Customer Support</h1>
            <p className="mt-xs">
              For support & sales related queries, please contact the below
              mentioned.
            </p>
          </div>
          <div></div>
        </div>
        <div className="grid gutter-md mt-lg">
          <div className="col-4">
            <div className="card p-lg h-full">
              <div className="bold">Customer Support</div>
              <div className="xs mt-sm">Aman Singh</div>
              <div className="xs">+91-8770743395</div>
              <div className="xs mt-sm">Mayank Kanojiya</div>
              <div className="xs">+91-7838056171</div>
            </div>
          </div>
          <div className="col-4">
            <div className="card p-lg">
              <div className="bold">Retail Sales Managers</div>
              <div className="xs mt-sm">Raj Karan</div>
              <div className="xs">+91-9971916107</div>
              <div className="xs mt-sm">Atar Singh</div>
              <div className="xs">+91-9587726877</div>
            </div>
          </div>
          <div className="col-4">
            <div className="card p-lg">
              <div className="bold">Area Sales Heads</div>
              <div className="xs mt-sm">Nishant Agarwal</div>
              <div className="xs">+91-8897237272</div>
              <div className="xs mt-sm">Sunil Panwar</div>
              <div className="xs">+91-7727888787</div>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
};

export default SupportPage;

#include <bits/stdc++.h>
using namespace std;
struct P{ string nume; long long p; };
int main(){ int n; cin>>n; P best{"",-1}; for(int i=0;i<n;i++){ P x; cin>>x.nume>>x.p; if(x.p>best.p) best=x; } cout<<best.nume<<' '<<best.p<<'\n'; }

#include <bits/stdc++.h>
using namespace std;
struct E{ string nume; int s; };
int main(){ ios::sync_with_stdio(0); cin.tie(0); int n; cin>>n; vector<E> v(n); for(auto&e:v){ int a,b,c; cin>>e.nume>>a>>b>>c; e.s=a+b+c; }
 sort(v.begin(),v.end(),[](const E&x,const E&y){ return x.s!=y.s?x.s>y.s:x.nume<y.nume; }); string o; for(auto&e:v){ o+=e.nume; o+='\n'; } cout<<o; }

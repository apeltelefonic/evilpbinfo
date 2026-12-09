#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);int q;scanf("%d",&q);string o;while(q--){long long x;scanf("%lld",&x);auto it=lower_bound(a.begin(),a.end(),x);if(it!=a.end()&&*it==x)o+=to_string(it-a.begin()+1);else o+="-1";o+='\n';}fputs(o.c_str(),stdout);}

#include <bits/stdc++.h>
using namespace std;
struct I{ long long a,b; };
int main(){ int n; scanf("%d",&n); vector<I> v(n); for(auto&x:v) scanf("%lld %lld",&x.a,&x.b); sort(v.begin(),v.end(),[](const I&x,const I&y){return x.a<y.a;});
 long long cnt=0,tot=0,ca=v[0].a,cb=v[0].b; for(int i=1;i<n;i++){ if(v[i].a<=cb) cb=max(cb,v[i].b); else { cnt++; tot+=cb-ca; ca=v[i].a; cb=v[i].b; } } cnt++; tot+=cb-ca; printf("%lld %lld\n",cnt,tot); }

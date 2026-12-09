#include <bits/stdc++.h>
using namespace std;
int main(){int n;long long S;scanf("%d %lld",&n,&S);vector<long long>p(n+1,0);for(int i=1;i<=n;i++){long long x;scanf("%lld",&x);p[i]=p[i-1]+x;}
vector<long long>v=p;sort(v.begin(),v.end());v.erase(unique(v.begin(),v.end()),v.end());vector<int>cnt(v.size(),0);long long r=0;
for(int i=0;i<=n;i++){long long w=p[i]-S;auto it=lower_bound(v.begin(),v.end(),w);if(it!=v.end()&&*it==w)r+=cnt[it-v.begin()];cnt[lower_bound(v.begin(),v.end(),p[i])-v.begin()]++;}printf("%lld\n",r);}

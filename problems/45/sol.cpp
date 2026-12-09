#include <bits/stdc++.h>
using namespace std;
int nc(long long x){int c=0;while(x){c++;x/=10;}return c;}
int main(){int n;scanf("%d",&n);vector<pair<int,long long>>a(n);for(auto&p:a){scanf("%lld",&p.second);p.first=nc(p.second);p.second=-p.second;}sort(a.begin(),a.end());for(int i=0;i<n;i++)printf(i?" %lld":"%lld",-a[i].second);printf("\n");}

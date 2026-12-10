#include <cstdio>
#include <vector>
#include <algorithm>
int sc(long long x){int s=0;while(x){s+=x%10;x/=10;}return s;}
int main(){int n;scanf("%d",&n);std::vector<std::pair<int,long long>>a(n);for(auto&p:a){scanf("%lld",&p.second);p.first=sc(p.second);}std::sort(a.begin(),a.end());for(auto&p:a)printf("%lld ",p.second);puts("");}

#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("6\n100 7 66 9 1000 13\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=4? R(2,12): t<=6?1000:100000; vector<long long>a(n); for(auto&x:a){int d=R(1,t>=9?10:9); long long lo=1; for(int i=1;i<d;i++)lo*=10; long long hi=min(lo*10-1,1000000000LL); if(lo>1000000000LL)lo=1000000000LL; x=R(lo,hi);} if(t==8) for(auto&x:a)x=R(1,20); printf("%d\n",n); pa(a);
}

#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("7\n13 4 66 7 1 9 8\n"); return 0; }
 auto pa=[&](vector<long long>&a){ for(size_t i=0;i<a.size();i++) printf("%lld%c",a[i],i+1==a.size()?'\n':' '); };
 int n= t==2?1: t<=5? R(2,10): 1000; long long M= t%2?1000000000:5; vector<long long>a(n); for(auto&x:a)x=R(-M,M); if(t==6) for(auto&x:a)x=7; if(t==7) for(int i=0;i<n;i++)a[i]=i; if(t==8) for(int i=0;i<n;i++)a[i]=-i; printf("%d\n",n); pa(a);
}

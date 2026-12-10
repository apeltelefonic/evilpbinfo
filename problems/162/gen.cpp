#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*137);
if(t==1){puts("3\n15 16 1000000000000000000");return 0;}
int q=t<3?100:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long n;if(t==2)n=i;else if(t<6){long long k=999999999LL-(long long)(r()%100000);n=k*k+(long long)(r()%3)-1;}else n=r()%1000000000000000001ULL;printf("%lld ",n);}puts("");}

#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*673);
if(t==1){puts("4\n1 5 8 9");return 0;}
if(t==2){puts("1\n7");return 0;}
int n=t<5?10:5000;printf("%d\n",n);
for(int i=1;i<=n;i++){long long x;if(t==5)x=1000000000;else if(t==6)x=(long long)i*i;else if(t==7)x=(long long)i*1000-(long long)(r()%1000);else x=r()%1000000001;printf("%lld ",x);}puts("");}

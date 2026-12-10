#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*107);
if(t==1){puts("5\n91 19 100 5 23");return 0;}
if(t==2){puts("1\n0");return 0;}
int n=t<5?30:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=t<5?r()%1000:t==5?r()%100:r()%1000000001;printf("%lld ",x);}puts("");}

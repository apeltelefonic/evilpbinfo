#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*29);
if(t==1){puts("5\n-10 -10 1 3 2");return 0;}
if(t==2){puts("3\n-1 -2 -3");return 0;}
if(t==3){puts("4\n-5 -4 0 0");return 0;}
if(t==4){puts("3\n1000000 1000000 1000000");return 0;}
int n=t<7?10:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==5)x=-(long long)(r()%1000000)-1;else if(t==8&&i<2)x=-1000000;else x=(long long)(r()%2000001)-1000000;printf("%lld ",x);}puts("");}

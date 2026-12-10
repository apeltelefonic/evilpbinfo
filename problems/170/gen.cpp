#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*179);
if(t==1){puts("5\n3 1 3 5 2");return 0;}
if(t==2){puts("2\n2 2");return 0;}
int n=t<5?10:1000000;vector<int>a(n);iota(a.begin(),a.end(),1);
int miss=t==5?n-1:r()%n,dup=t==5?n-2:r()%n;while(dup==miss)dup=r()%n;if(t==6){miss=0;dup=n-1;}a[miss]=a[dup];
shuffle(a.begin(),a.end(),r);printf("%d\n",n);for(int x:a)printf("%d ",x);puts("");}
